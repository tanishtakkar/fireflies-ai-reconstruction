"""Centralized authentication, opaque session management, RBAC, CSRF, SSRF, rate-limiting & audit logging."""
from __future__ import annotations

import hashlib
import hmac
import ipaddress
import json
import logging
import secrets
import time
import uuid
from collections import defaultdict, deque
from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from urllib.parse import urlparse

from fastapi import Depends, HTTPException, Request, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.core.config import Settings, get_settings
from app.models.security import AuthSession, SecurityAuditLog, utcnow

logger = logging.getLogger("app.security")

VALID_ROLES = ("viewer", "member", "admin")
SAFE_HTTP_METHODS = frozenset({"GET", "HEAD", "OPTIONS"})


@dataclass(frozen=True)
class Principal:
    session_id: str
    user_email: str
    display_name: str
    role: str
    workspace_id: str
    csrf_token: str
    auth_mode: str


def hash_session_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def _as_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def get_client_ip(request: Request) -> str:
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


def get_request_id(request: Request) -> str:
    return str(getattr(request.state, "request_id", ""))


def record_security_event(
    db: Session,
    *,
    event_type: str,
    outcome: str = "success",
    actor_email: str = "anonymous",
    actor_role: str = "anonymous",
    request: Request | None = None,
    resource_type: str = "",
    resource_id: str = "",
    details: dict[str, object] | None = None,
) -> None:
    """Persist structured security event without ever logging secrets, tokens, or passwords."""
    safe_details: dict[str, object] = {}
    if details:
        for k, v in details.items():
            lowered = k.lower()
            if any(s in lowered for s in ("password", "secret", "token", "cookie", "key", "auth")):
                safe_details[k] = "[REDACTED]"
            else:
                safe_details[k] = v

    req_id = get_request_id(request) if request else ""
    ip = get_client_ip(request) if request else ""
    try:
        row = SecurityAuditLog(
            id=str(uuid.uuid4()),
            event_type=event_type[:64],
            actor_email=actor_email[:255],
            actor_role=actor_role[:32],
            request_id=req_id[:64],
            ip_address=ip[:64],
            resource_type=resource_type[:64],
            resource_id=resource_id[:64],
            outcome=outcome[:32],
            details_json=json.dumps(safe_details),
            created_at=utcnow(),
        )
        db.add(row)
        db.commit()
    except Exception:
        db.rollback()

    logger.info(
        "security_event event_type=%s outcome=%s actor=%s role=%s resource=%s:%s request_id=%s",
        event_type,
        outcome,
        actor_email,
        actor_role,
        resource_type,
        resource_id,
        req_id,
    )


def create_server_session(
    db: Session,
    cfg: Settings,
    *,
    user_email: str,
    display_name: str,
    role: str = "member",
    workspace_id: str | None = None,
    auth_mode: str | None = None,
) -> tuple[AuthSession, str]:
    """Create a new opaque server-side session and return (AuthSession, raw_cookie_token)."""
    safe_role = role if role in VALID_ROLES else "member"
    raw_token = secrets.token_urlsafe(32)
    csrf_token = secrets.token_urlsafe(24)
    now = utcnow()
    session = AuthSession(
        id=str(uuid.uuid4()),
        token_hash=hash_session_token(raw_token),
        csrf_token=csrf_token,
        user_email=user_email.strip().lower()[:255],
        display_name=display_name.strip()[:120] or "Workspace User",
        role=safe_role,
        workspace_id=(workspace_id or cfg.default_workspace_id)[:64],
        auth_mode=(auth_mode or cfg.auth_mode)[:32],
        created_at=now,
        last_seen_at=now,
        expires_at=now + timedelta(seconds=cfg.session_ttl_seconds),
        revoked_at=None,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session, raw_token


def set_session_cookies(response: Response, cfg: Settings, raw_token: str, csrf_token: str) -> None:
    response.set_cookie(
        key=cfg.session_cookie_name,
        value=raw_token,
        max_age=cfg.session_ttl_seconds,
        httponly=True,
        secure=cfg.cookie_secure,
        samesite="lax",
        path="/",
    )
    response.set_cookie(
        key=cfg.csrf_cookie_name,
        value=csrf_token,
        max_age=cfg.session_ttl_seconds,
        httponly=False,
        secure=cfg.cookie_secure,
        samesite="lax",
        path="/",
    )


def clear_session_cookies(response: Response, cfg: Settings) -> None:
    response.delete_cookie(key=cfg.session_cookie_name, path="/")
    response.delete_cookie(key=cfg.csrf_cookie_name, path="/")


def revoke_session_by_token(db: Session, raw_token: str) -> AuthSession | None:
    token_hash = hash_session_token(raw_token)
    session = db.scalar(select(AuthSession).where(AuthSession.token_hash == token_hash))
    if session and session.revoked_at is None:
        session.revoked_at = utcnow()
        db.add(session)
        db.commit()
    return session


def get_current_principal(
    request: Request,
    db: Session = Depends(get_db),
) -> Principal:
    """Validate opaque HttpOnly session cookie against SQLite auth_sessions."""
    cfg: Settings = getattr(request.app.state, "settings", None) or get_settings()
    raw_token = request.cookies.get(cfg.session_cookie_name)
    if not raw_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required. Sign in to access workspace resources.",
        )

    token_hash = hash_session_token(raw_token)
    session = db.scalar(select(AuthSession).where(AuthSession.token_hash == token_hash))
    now = utcnow()

    if session is None or session.revoked_at is not None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or revoked session.",
        )

    if _as_utc(session.expires_at) <= now:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please sign in again.",
        )

    idle_limit = _as_utc(session.last_seen_at) + timedelta(seconds=cfg.session_idle_timeout_seconds)
    if idle_limit <= now:
        session.revoked_at = now
        db.add(session)
        db.commit()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session timed out due to inactivity.",
        )

    # Refresh last_seen_at smoothly (throttle DB writes to once per 60s)
    if (now - _as_utc(session.last_seen_at)).total_seconds() >= 60:
        session.last_seen_at = now
        db.add(session)
        db.commit()

    principal = Principal(
        session_id=session.id,
        user_email=session.user_email,
        display_name=session.display_name,
        role=session.role,
        workspace_id=session.workspace_id,
        csrf_token=session.csrf_token,
        auth_mode=session.auth_mode,
    )
    request.state.principal = principal
    return principal


def verify_csrf_for_principal(request: Request, principal: Principal) -> None:
    """Enforce server-bound CSRF token validation on all state-changing cookie requests."""
    if request.method.upper() in SAFE_HTTP_METHODS:
        return
    submitted = request.headers.get("X-CSRF-Token", "").strip()
    if not submitted or not hmac.compare_digest(submitted, principal.csrf_token):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Missing or invalid CSRF token.",
        )


def require_authenticated(
    request: Request,
    principal: Principal = Depends(get_current_principal),
    db: Session = Depends(get_db),
) -> Principal:
    """Centralized dependency for all authenticated workspace API routers."""
    cfg: Settings = getattr(request.app.state, "settings", None) or get_settings()

    # 1. Verify CSRF on state-changing requests
    verify_csrf_for_principal(request, principal)

    # 2. Enforce workspace object-level isolation (prevents cross-workspace IDOR)
    if principal.workspace_id != cfg.default_workspace_id and principal.role != "admin":
        record_security_event(
            db,
            event_type="workspace_access_denied",
            outcome="denied",
            actor_email=principal.user_email,
            actor_role=principal.role,
            request=request,
            resource_type="workspace",
            resource_id=cfg.default_workspace_id,
            details={"principal_workspace": principal.workspace_id},
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied: resource belongs to a different workspace.",
        )

    # 3. Enforce viewer read-only restriction
    if principal.role == "viewer" and request.method.upper() not in SAFE_HTTP_METHODS:
        record_security_event(
            db,
            event_type="write_denied_viewer",
            outcome="denied",
            actor_email=principal.user_email,
            actor_role=principal.role,
            request=request,
            resource_type="api",
            resource_id=request.url.path,
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Viewer role does not have permission to modify workspace resources.",
        )

    return principal


def require_role(*allowed_roles: str) -> Callable[..., Principal]:
    """Dependency factory enforcing server-side RBAC."""

    def _dependency(
        request: Request,
        principal: Principal = Depends(get_current_principal),
        db: Session = Depends(get_db),
    ) -> Principal:
        verify_csrf_for_principal(request, principal)
        if principal.role not in allowed_roles:
            record_security_event(
                db,
                event_type="permission_denied",
                outcome="denied",
                actor_email=principal.user_email,
                actor_role=principal.role,
                request=request,
                resource_type="admin_endpoint",
                resource_id=request.url.path,
                details={"required_roles": list(allowed_roles)},
            )
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions for this operation.",
            )
        return principal

    return _dependency


class SlidingWindowRateLimiter:
    """In-memory per-key sliding-window rate limiter suitable for single-instance deployment."""

    def __init__(self) -> None:
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def check(self, key: str, limit: int, window_seconds: int = 60) -> None:
        now = time.monotonic()
        cutoff = now - window_seconds
        bucket = self._hits[key]
        while bucket and bucket[0] < cutoff:
            bucket.popleft()
        if len(bucket) >= limit:
            retry_after = max(1, int(window_seconds - (now - bucket[0])))
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Rate limit exceeded. Please retry later.",
                headers={"Retry-After": str(retry_after)},
            )
        bucket.append(now)

    def reset(self) -> None:
        self._hits.clear()


rate_limiter = SlidingWindowRateLimiter()


def validate_safe_external_url(raw_url: str) -> str:
    """Reject unsafe URL schemes, loopback, link-local (cloud metadata), and RFC1918 private IPs."""
    url = raw_url.strip()
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https"):
        raise ValueError("Only http and https URLs are permitted.")
    host = (parsed.hostname or "").strip().lower()
    if not host:
        raise ValueError("URL must include a valid hostname.")
    if host in ("localhost", "127.0.0.1", "0.0.0.0", "::1") or host.endswith(".local") or host.endswith(".internal"):
        raise ValueError("Local or internal network destinations are not allowed.")
    try:
        ip = ipaddress.ip_address(host)
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast:
            raise ValueError("Private, loopback, or cloud metadata IP destinations are not allowed.")
    except ValueError as exc:
        if "not allowed" in str(exc):
            raise
        # Host is a domain name, not an IP literal — allowed after hostname checks
    return url
