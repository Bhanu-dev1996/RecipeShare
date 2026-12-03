from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.core.security import get_current_user, require_moderator
from app.db.session import get_db
from app.models.tables import Comment, ModerationAction, Profile, Recipe, Report
from app.schemas.domain import ModerationActionIn, ReportCreate, ReportOut, ReportResolveIn

router = APIRouter(tags=["moderation"])


@router.post("/reports", response_model=ReportOut, status_code=201)
def submit_report(
    body: ReportCreate,
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = Report(
        reporter_id=current_user.id,
        target_type=body.target_type,
        target_id=body.target_id,
        reason=body.reason,
        details=body.details,
        status="open",
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report


@router.get("/admin/reports", response_model=list[ReportOut])
def list_moderation_reports(
    _mod: Profile = Depends(require_moderator),
    db: Session = Depends(get_db),
):
    return db.scalars(select(Report).order_by(Report.created_at.desc())).all()


@router.post("/admin/reports/{report_id}/resolve", response_model=ReportOut)
def resolve_report(
    report_id: str,
    body: ReportResolveIn,
    mod: Profile = Depends(require_moderator),
    db: Session = Depends(get_db),
):
    report = db.get(Report, report_id)
    if not report:
        raise ApiError(404, "REPORT_NOT_FOUND", "Report not found.")

    report.status = "resolved" if body.decision == "resolve" else "dismissed"
    report.resolved_at = datetime.now(timezone.utc)
    db.add(
        ModerationAction(
            moderator_id=mod.id,
            target_type=report.target_type,
            target_id=report.target_id,
            action=f"report_{body.decision}",
            reason=body.reason,
        )
    )
    db.commit()
    db.refresh(report)
    return report


def _set_content_visibility(
    content_type: str,
    target_id: str,
    hide: bool,
    reason: str,
    mod: Profile,
    db: Session,
) -> dict:
    if content_type == "recipe":
        obj = db.get(Recipe, target_id)
        if not obj:
            raise ApiError(404, "RECIPE_NOT_FOUND", "Recipe not found.")
        obj.status = "hidden" if hide else "published"
    elif content_type == "comment":
        obj = db.get(Comment, target_id)
        if not obj:
            raise ApiError(404, "COMMENT_NOT_FOUND", "Comment not found.")
        obj.status = "hidden" if hide else "visible"
    elif content_type == "profile":
        obj = db.get(Profile, target_id)
        if not obj:
            raise ApiError(404, "PROFILE_NOT_FOUND", "Profile not found.")
        obj.status = "suspended" if hide else "active"
    else:
        raise ApiError(400, "INVALID_CONTENT_TYPE", "Supported types: recipe, comment, profile.")

    action_name = "hide_content" if hide else "restore_content"
    db.add(
        ModerationAction(
            moderator_id=mod.id,
            target_type=content_type,
            target_id=target_id,
            action=action_name,
            reason=reason,
        )
    )
    db.commit()
    return {"status": "ok", "action": action_name, "target_type": content_type, "target_id": target_id}


@router.post("/admin/content/{content_type}/{target_id}/hide")
def hide_content(
    content_type: str,
    target_id: str,
    body: ModerationActionIn,
    mod: Profile = Depends(require_moderator),
    db: Session = Depends(get_db),
):
    return _set_content_visibility(content_type, target_id, True, body.reason, mod, db)


@router.post("/admin/content/{content_type}/{target_id}/restore")
def restore_content(
    content_type: str,
    target_id: str,
    body: ModerationActionIn,
    mod: Profile = Depends(require_moderator),
    db: Session = Depends(get_db),
):
    return _set_content_visibility(content_type, target_id, False, body.reason, mod, db)
