from __future__ import annotations

import logging
import sqlite3
from pathlib import Path
from typing import Any

from sqlalchemy import Engine, create_engine, event, text
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.core.config import Settings, get_settings

logger = logging.getLogger(__name__)


class Base(DeclarativeBase):
    """Declarative base for all SQLAlchemy 2.0 ORM models."""


def _is_sqlite_url(database_url: str) -> bool:
    return database_url.startswith("sqlite")


def _extract_sqlite_path(database_url: str) -> Path | None:
    prefix = "sqlite:///"
    if not database_url.startswith(prefix):
        return None
    raw = database_url[len(prefix):]
    if raw in ("", ":memory:") or raw.startswith("file::memory:"):
        return None
    return Path(raw)


def _apply_per_connection_pragmas(dbapi_connection: Any, _connection_record: Any) -> None:
    """Apply per-connection SQLite pragmas.

    NOTE: journal_mode=WAL is intentionally NOT set here; it is configured once
    during controlled database initialization via init_sqlite_database().
    """
    if isinstance(dbapi_connection, sqlite3.Connection):
        cursor = dbapi_connection.cursor()
        try:
            cursor.execute("PRAGMA foreign_keys = ON;")
            cursor.execute("PRAGMA busy_timeout = 5000;")
            cursor.execute("PRAGMA synchronous = NORMAL;")
        finally:
            cursor.close()


def create_db_engine(database_url: str) -> Engine:
    connect_args: dict[str, Any] = {}
    if _is_sqlite_url(database_url):
        # Required for synchronous SQLAlchemy inside FastAPI's threadpool.
        connect_args["check_same_thread"] = False
        sqlite_path = _extract_sqlite_path(database_url)
        if sqlite_path is not None:
            sqlite_path.parent.mkdir(parents=True, exist_ok=True)

    engine = create_engine(
        database_url,
        connect_args=connect_args,
        future=True,
        pool_pre_ping=True,
    )

    if _is_sqlite_url(database_url):
        event.listen(engine, "connect", _apply_per_connection_pragmas)

    return engine


def init_sqlite_database(engine: Engine, database_url: str) -> dict[str, Any]:
    """Controlled one-time SQLite initialization (enables WAL mode once for file DBs)."""
    if not _is_sqlite_url(database_url):
        return {"sqlite": False}

    sqlite_path = _extract_sqlite_path(database_url)
    with engine.begin() as conn:
        if sqlite_path is not None:
            wal_mode = conn.execute(text("PRAGMA journal_mode = WAL;")).scalar_one()
        else:
            wal_mode = conn.execute(text("PRAGMA journal_mode;")).scalar_one()

        fk = conn.execute(text("PRAGMA foreign_keys;")).scalar_one()
        busy = conn.execute(text("PRAGMA busy_timeout;")).scalar_one()
        sync = conn.execute(text("PRAGMA synchronous;")).scalar_one()

    status = {
        "sqlite": True,
        "journal_mode": str(wal_mode).lower(),
        "foreign_keys": int(fk),
        "busy_timeout": int(busy),
        "synchronous": int(sync),
    }
    logger.info("SQLite database initialized", extra={"extra_fields": status})
    return status


def inspect_database_readiness(session: Session) -> dict[str, Any]:
    """Verify DB connectivity, SQLite version, FTS5 availability, and active pragmas."""
    session.execute(text("SELECT 1")).scalar_one()
    sqlite_version = session.execute(text("SELECT sqlite_version()")).scalar_one()
    compile_opts = [row[0] for row in session.execute(text("PRAGMA compile_options")).fetchall()]
    fts5_available = any("FTS5" in str(opt).upper() for opt in compile_opts)

    journal_mode = str(session.execute(text("PRAGMA journal_mode")).scalar_one()).lower()
    foreign_keys = int(session.execute(text("PRAGMA foreign_keys")).scalar_one())
    busy_timeout = int(session.execute(text("PRAGMA busy_timeout")).scalar_one())
    synchronous = int(session.execute(text("PRAGMA synchronous")).scalar_one())

    return {
        "database_ok": True,
        "sqlite_version": str(sqlite_version),
        "fts5_available": fts5_available,
        "pragmas": {
            "journal_mode": journal_mode,
            "foreign_keys": foreign_keys,
            "busy_timeout": busy_timeout,
            "synchronous": synchronous,
        },
    }


def build_session_factory(settings: Settings | None = None) -> tuple[Engine, sessionmaker[Session]]:
    cfg = settings or get_settings()
    engine = create_db_engine(cfg.database_url)
    factory = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)
    return engine, factory
