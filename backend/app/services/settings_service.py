from __future__ import annotations

import json
from typing import Any

from sqlalchemy.orm import Session

from app.core.exceptions import ConflictError
from app.models.meeting import utc_now
from app.models.settings import WorkspaceSettings
from app.repositories.settings_repo import SettingsRepository
from app.schemas.workspace import WorkspaceSettingsOut, WorkspaceSettingsUpdateRequest


def _safe_json_load(raw: str, default: Any) -> Any:
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return default


def _to_settings_out(row: WorkspaceSettings) -> WorkspaceSettingsOut:
    return WorkspaceSettingsOut(
        id=row.id,
        user_name=row.user_name,
        user_email=row.user_email,
        role=row.role,
        job_title=row.job_title,
        plan_tier="free",  # Free-access guarantee is strictly immutable
        onboarding_completed=row.onboarding_completed,
        onboarding_step=row.onboarding_step,
        selected_features=_safe_json_load(row.selected_features_json, ["notetaker"]),
        meeting_prefs=_safe_json_load(row.meeting_prefs_json, {}),
        connected_integrations=_safe_json_load(row.connected_integrations_json, []),
        promo_banner_dismissed=row.promo_banner_dismissed,
        assistant_banner_dismissed=row.assistant_banner_dismissed,
        checklist_completed_ids=_safe_json_load(row.checklist_completed_json, []),
        version=row.version,
        updated_at=row.updated_at,
    )


class SettingsService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.repo = SettingsRepository(db)

    def get_settings(self) -> WorkspaceSettingsOut:
        row = self.repo.get_or_create_default()
        self.db.commit()
        return _to_settings_out(row)

    def update_settings(self, payload: WorkspaceSettingsUpdateRequest) -> WorkspaceSettingsOut:
        row = self.repo.get_or_create_default()
        if row.version != payload.expected_version:
            raise ConflictError(
                f"Settings version conflict: expected {payload.expected_version}, current is {row.version}.",
                details=[{"field": "expected_version", "issue": f"Current version is {row.version}"}],
            )

        try:
            if payload.user_name is not None:
                row.user_name = payload.user_name.strip()
            if payload.user_email is not None:
                row.user_email = payload.user_email.strip().lower()
            if payload.role is not None:
                row.role = payload.role.strip() or None
            if payload.job_title is not None:
                row.job_title = payload.job_title.strip() or None
            if payload.onboarding_completed is not None:
                row.onboarding_completed = payload.onboarding_completed
            if payload.onboarding_step is not None:
                row.onboarding_step = payload.onboarding_step
            if payload.selected_features is not None:
                row.selected_features_json = json.dumps(payload.selected_features)
            if payload.meeting_prefs is not None:
                row.meeting_prefs_json = json.dumps(payload.meeting_prefs)
            if payload.connected_integrations is not None:
                row.connected_integrations_json = json.dumps(payload.connected_integrations)
            if payload.promo_banner_dismissed is not None:
                row.promo_banner_dismissed = payload.promo_banner_dismissed
            if payload.assistant_banner_dismissed is not None:
                row.assistant_banner_dismissed = payload.assistant_banner_dismissed
            if payload.checklist_completed_ids is not None:
                row.checklist_completed_json = json.dumps(payload.checklist_completed_ids)

            row.plan_tier = "free"
            row.version += 1
            row.updated_at = utc_now()
            self.db.commit()
            self.db.refresh(row)
        except Exception:
            self.db.rollback()
            raise

        return _to_settings_out(row)
