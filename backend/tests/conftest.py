from __future__ import annotations

import os
from collections.abc import Generator
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient

from app.core.config import Settings, get_settings
from app.core.security import rate_limiter
from app.main import create_app


def run_alembic_upgrade(db_url: str) -> None:
    backend_root = Path(__file__).resolve().parent.parent
    alembic_cfg = Config(str(backend_root / "alembic.ini"))
    alembic_cfg.set_main_option("script_location", str(backend_root / "alembic"))
    prev_url = os.environ.get("DATABASE_URL")
    os.environ["DATABASE_URL"] = db_url
    get_settings.cache_clear()
    try:
        command.upgrade(alembic_cfg, "head")
    finally:
        if prev_url is None:
            os.environ.pop("DATABASE_URL", None)
        else:
            os.environ["DATABASE_URL"] = prev_url
        get_settings.cache_clear()


@pytest.fixture()
def migrated_db_url(tmp_path: Path) -> str:
    db_file = tmp_path / "test_fireflies.db"
    db_url = f"sqlite:///{db_file.as_posix()}"
    run_alembic_upgrade(db_url)
    return db_url


@pytest.fixture()
def test_client(migrated_db_url: str, tmp_path: Path) -> Generator[TestClient, None, None]:
    rate_limiter.reset()
    settings = Settings(
        app_env="test",
        database_url=migrated_db_url,
        media_storage_dir=str(tmp_path / "media"),
    )
    app = create_app(settings_override=settings)
    with TestClient(app) as client:
        login = client.post(
            "/api/v1/auth/demo-login",
            json={"email": "pytest@demo.fireflies.local", "display_name": "Pytest User"},
        )
        assert login.status_code == 200
        client.headers["X-CSRF-Token"] = login.json()["csrf_token"]
        yield client


@pytest.fixture()
def anon_client(migrated_db_url: str, tmp_path: Path) -> Generator[TestClient, None, None]:
    rate_limiter.reset()
    settings = Settings(
        app_env="test",
        database_url=migrated_db_url,
        media_storage_dir=str(tmp_path / "media"),
    )
    app = create_app(settings_override=settings)
    with TestClient(app) as client:
        yield client
