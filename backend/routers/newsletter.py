import secrets
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from database import get_db
import models, auth
import re

router = APIRouter(prefix="/api/newsletter", tags=["newsletter"])

EMAIL_RE = re.compile(r"^[^@\s,;<>\"]+@[^@\s,;<>\"]+\.[^@\s,;<>\"]+$")


class SubscribeIn(BaseModel):
    email: str
    name: str = ""
    consent: bool = False
    website: str = ""  # honeypot: people never see this field


class UnsubscribeIn(BaseModel):
    token: str


@router.post("/subscribe")
def subscribe(data: SubscribeIn, db: Session = Depends(get_db)):
    # Same reply for new and existing addresses, so the form can't be used to check who subscribed.
    ok = {"message": "Thank you. You are on the L-PRES newsletter list."}
    if data.website:
        return ok
    email = data.email.strip().lower()
    if len(email) > 200 or not EMAIL_RE.match(email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")
    if not data.consent:
        raise HTTPException(status_code=400, detail="Please tick the consent box to subscribe.")

    sub = db.query(models.Subscriber).filter(models.Subscriber.email == email).first()
    if sub:
        sub.is_active = True
    else:
        db.add(models.Subscriber(email=email, name=data.name.strip()[:100], token=secrets.token_urlsafe(24)))
    try:
        db.commit()
    except IntegrityError:  # two requests for the same new address
        db.rollback()
    return ok


@router.post("/unsubscribe")
def unsubscribe(data: UnsubscribeIn, db: Session = Depends(get_db)):
    sub = db.query(models.Subscriber).filter(models.Subscriber.token == data.token).first()
    if not sub:
        raise HTTPException(status_code=404, detail="This unsubscribe link is not valid.")
    sub.is_active = False
    db.commit()
    return {"message": "You have been unsubscribed."}


@router.get("/admin/subscribers")
def list_subscribers(db: Session = Depends(get_db), _: models.Admin = Depends(auth.get_current_admin)):
    rows = db.query(models.Subscriber).order_by(models.Subscriber.id.desc()).all()
    return [
        {"id": s.token, "email": s.email, "name": s.name, "token": s.token,
         "is_active": s.is_active, "created_at": s.created_at}
        for s in rows
    ]


@router.delete("/admin/subscribers/{token}")
def delete_subscriber(token: str, db: Session = Depends(get_db), _: models.Admin = Depends(auth.get_current_admin)):
    sub = db.query(models.Subscriber).filter(models.Subscriber.token == token).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subscriber not found")
    db.delete(sub)
    db.commit()
    return {"message": "Subscriber deleted"}
