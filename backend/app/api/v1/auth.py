"""Authentication, session lifecycle, and admin security endpoints."""
from __future__ import annotations

from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.api.deps import get_db
from app.core.config import Settings, get_settings
from app.core.security import (
    Principal,
    clear_session_cookies,
    create_server_session,
    get_client_ip,
    get_current_principal,
    rate_limiter,
    record_security_event,
    require_role,
    revoke_session_by_token,
    set_session_cookies,
)
from app.models.security import AuthSession, SecurityAuditLog

router = APIRouter(tags=["Authentication & Security"])


class DemoLoginRequest(BaseModel):
    """Demo sign-in request — ignores any client-supplied role or admin flags."""

    model_config = ConfigDict(extra="ignore")

    email: str = Field(default="alex.morgan@demo.fireflies.local", min_length=3, max_length=255)
    display_name: str = Field(default="Alex Morgan", min_length=1, max_length=120)
    provider: str = Field(default="demo", max_length=32)


class SessionPrincipalOut(BaseModel):
    authenticated: bool = True
    session_id: str
    user_email: str
    display_name: str
    role: str
    workspace_id: str
    auth_mode: str
    csrf_token: str


class AuditLogEntryOut(BaseModel):
    id: str
    event_type: str
    actor_email: str
    actor_role: str
    request_id: str
    resource_type: str
    resource_id: str
    outcome: str
    created_at: datetime


class AuditLogListOut(BaseModel):
    items: list[AuditLogEntryOut]
    total: int


@router.post("/auth/demo-login", response_model=SessionPrincipalOut)
def demo_login(
    payload: DemoLoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> SessionPrincipalOut:
    """Issue a server-controlled HttpOnly demo session (member role only; disabled in production mode)."""
    cfg: Settings = getattr(request.app.state, "settings", None) or get_settings()
    rate_limiter.check(f"auth:demo:{get_client_ip(request)}", cfg.auth_rate_limit_per_minute, 60)

    if cfg.auth_mode != "demo":
        record_security_event(
            db,
            event_type="demo_login_blocked_in_production",
            outcome="denied",
            actor_email=payload.email,
            request=request,
        )
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Demo login is disabled in production mode.",
        )

    # Rotate any prior session cookie cleanly
    existing_cookie = request.cookies.get(cfg.session_cookie_name)
    if existing_cookie:
        revoke_session_by_token(db, existing_cookie)

    # Security invariant: demo login ALWAYS assigns role="member" and default demo workspace
    session, raw_token = create_server_session(
        db,
        cfg,
        user_email=payload.email,
        display_name=payload.display_name,
        role="member",
        workspace_id=cfg.default_workspace_id,
        auth_mode="demo",
    )
    set_session_cookies(response, cfg, raw_token, session.csrf_token)

    record_security_event(
        db,
        event_type="auth_demo_login",
        outcome="success",
        actor_email=session.user_email,
        actor_role=session.role,
        request=request,
        resource_type="session",
        resource_id=session.id,
        details={"provider": payload.provider},
    )

    return SessionPrincipalOut(
        session_id=session.id,
        user_email=session.user_email,
        display_name=session.display_name,
        role=session.role,
        workspace_id=session.workspace_id,
        auth_mode=session.auth_mode,
        csrf_token=session.csrf_token,
    )


@router.get("/auth/session", response_model=SessionPrincipalOut)
def get_session(
    principal: Principal = Depends(get_current_principal),
) -> SessionPrincipalOut:
    """Verify current HttpOnly session cookie and return authenticated principal metadata."""
    return SessionPrincipalOut(
        session_id=principal.session_id,
        user_email=principal.user_email,
        display_name=principal.display_name,
        role=principal.role,
        workspace_id=principal.workspace_id,
        auth_mode=principal.auth_mode,
        csrf_token=principal.csrf_token,
    )


@router.post("/auth/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
) -> Response:
    """Revoke active server-side session and clear HttpOnly/CSRF cookies."""
    cfg: Settings = getattr(request.app.state, "settings", None) or get_settings()
    raw_token = request.cookies.get(cfg.session_cookie_name)
    revoked = revoke_session_by_token(db, raw_token) if raw_token else None
    clear_session_cookies(response, cfg)

    record_security_event(
        db,
        event_type="auth_logout",
        outcome="success",
        actor_email=revoked.user_email if revoked else "anonymous",
        actor_role=revoked.role if revoked else "anonymous",
        request=request,
        resource_type="session",
        resource_id=revoked.id if revoked else "",
    )
    response.status_code = status.HTTP_204_NO_CONTENT
    return response


@router.get("/admin/audit-logs", response_model=AuditLogListOut)
def list_audit_logs(
    limit: int = 50,
    principal: Principal = Depends(require_role("admin")),
    db: Session = Depends(get_db),
) -> AuditLogListOut:
    """Admin-only security audit log viewer (401 unauthenticated, 403 for non-admin roles)."""
    capped = max(1, min(limit, 200))
    rows = db.scalars(
        select(SecurityAuditLog).order_by(desc(SecurityAuditLog.created_at)).limit(capped)
    ).all()
    items = [
        AuditLogEntryOut(
            id=r.id,
            event_type=r.event_type,
            actor_email=r.actor_email,
            actor_role=r.actor_role,
            request_id=r.request_id,
            resource_type=r.resource_type,
            resource_id=r.resource_id,
            outcome=r.outcome,
            created_at=r.created_at,
        )
        for r in rows
    ]
    return AuditLogListOut(items=items, total=len(items))
