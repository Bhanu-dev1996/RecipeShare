import uuid
from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import ApiError
from app.core.security import get_current_user, get_optional_user, require_moderator
from app.db.session import get_db
from app.models.tables import Profile, SupportTicket
from app.schemas.domain import (
    SupportTicketCreate,
    SupportTicketOut,
    SupportTicketPublicOut,
    SupportTicketStatusUpdate,
)

router = APIRouter(tags=["support"])

ALLOWED_ATTACHMENT_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
    "text/plain",
}


def _generate_reference() -> str:
    return f"RS-{uuid.uuid4().hex[:8].upper()}"


@router.post("/support/tickets", response_model=SupportTicketPublicOut, status_code=201)
def create_support_ticket(
    body: SupportTicketCreate,
    current_user: Profile | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    if not body.privacy_acknowledged:
        raise ApiError(
            422,
            "PRIVACY_ACK_REQUIRED",
            "Please acknowledge the Privacy Policy notice before submitting.",
        )

    if body.attachment_type and body.attachment_type not in ALLOWED_ATTACHMENT_TYPES:
        raise ApiError(
            422,
            "INVALID_ATTACHMENT_TYPE",
            "Supported attachments are JPEG, PNG, WebP, PDF, or plain text up to 5 MB.",
        )

    ticket = SupportTicket(
        reference_code=_generate_reference(),
        user_id=current_user.id if current_user else None,
        contact_name=body.name.strip(),
        contact_email=body.email.strip().lower(),
        category=body.category,
        subject=body.subject.strip(),
        message=body.message.strip(),
        related_url=body.related_url.strip() if body.related_url else None,
        attachment_name=body.attachment_name.strip() if body.attachment_name else None,
        attachment_type=body.attachment_type,
        attachment_size=body.attachment_size,
        status="open",
        privacy_acknowledged=True,
    )
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return ticket


@router.get("/support/tickets/track", response_model=SupportTicketPublicOut)
def track_support_ticket(
    reference: str = Query(min_length=4, max_length=32),
    email: str = Query(min_length=5, max_length=254),
    db: Session = Depends(get_db),
):
    ref = reference.strip().upper()
    norm_email = email.strip().lower()
    ticket = db.scalar(
        select(SupportTicket).where(
            SupportTicket.reference_code == ref,
            SupportTicket.contact_email == norm_email,
        )
    )
    if not ticket:
        raise ApiError(
            404,
            "TICKET_NOT_FOUND",
            "No support ticket matched that reference code and email address.",
        )
    return ticket


@router.get("/support/tickets/me", response_model=list[SupportTicketPublicOut])
def list_my_support_tickets(
    current_user: Profile = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return db.scalars(
        select(SupportTicket)
        .where(SupportTicket.user_id == current_user.id)
        .order_by(SupportTicket.created_at.desc())
    ).all()


@router.get("/admin/support/tickets", response_model=list[SupportTicketOut])
def list_admin_support_tickets(
    _mod: Profile = Depends(require_moderator),
    db: Session = Depends(get_db),
):
    return db.scalars(
        select(SupportTicket).order_by(SupportTicket.created_at.desc())
    ).all()


@router.get("/admin/support/tickets/{ticket_id}", response_model=SupportTicketOut)
def get_admin_support_ticket(
    ticket_id: str,
    _mod: Profile = Depends(require_moderator),
    db: Session = Depends(get_db),
):
    ticket = db.get(SupportTicket, ticket_id)
    if not ticket:
        raise ApiError(404, "TICKET_NOT_FOUND", "Support ticket not found.")
    return ticket


@router.patch("/admin/support/tickets/{ticket_id}", response_model=SupportTicketOut)
def update_admin_support_ticket(
    ticket_id: str,
    body: SupportTicketStatusUpdate,
    mod: Profile = Depends(require_moderator),
    db: Session = Depends(get_db),
):
    ticket = db.get(SupportTicket, ticket_id)
    if not ticket:
        raise ApiError(404, "TICKET_NOT_FOUND", "Support ticket not found.")
    ticket.status = body.status
    if body.resolution_note is not None:
        ticket.resolution_note = body.resolution_note.strip()
    ticket.assigned_moderator_id = mod.id
    db.add(ticket)
    db.commit()
    db.refresh(ticket)
    return ticket
