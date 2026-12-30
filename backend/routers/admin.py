from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
from database import get_db
import models, schemas, auth

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.post("/register", response_model=dict)
def register_admin(
    admin_data: schemas.AdminCreate,
    db: Session = Depends(get_db),
    _: models.Admin = Depends(auth.get_current_admin),
):
    problem = auth.password_problem(admin_data.password)
    if problem:
        raise HTTPException(status_code=400, detail=problem)
    existing = db.query(models.Admin).filter(
        (models.Admin.username == admin_data.username) |
        (models.Admin.email == admin_data.email)
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username or email already exists")

    hashed = auth.get_password_hash(admin_data.password)
    admin = models.Admin(
        username=admin_data.username,
        email=admin_data.email,
        hashed_password=hashed,
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)
    return {"message": "Admin created successfully", "id": admin.id}


@router.post("/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    admin = db.query(models.Admin).filter(models.Admin.username == form_data.username).first()
    if not admin or not auth.verify_password(form_data.password, admin.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
        )
    return {"access_token": auth.token_for(admin), "token_type": "bearer"}


@router.get("/me")
def get_me(current_admin: models.Admin = Depends(auth.get_current_admin)):
    return {"id": current_admin.id, "username": current_admin.username, "email": current_admin.email}


@router.post("/change-password", response_model=schemas.Token)
def change_password(
    data: schemas.PasswordChange,
    db: Session = Depends(get_db),
    current_admin: models.Admin = Depends(auth.get_current_admin),
):
    # 400, not 401: the browser client signs the user out on any 401.
    if not auth.verify_password(data.current_password, current_admin.hashed_password):
        raise HTTPException(status_code=400, detail="Your current password is not correct.")
    problem = auth.password_problem(data.new_password)
    if not problem and data.new_password == data.current_password:
        problem = "The new password must be different from the current one."
    if problem:
        raise HTTPException(status_code=400, detail=problem)
    current_admin.hashed_password = auth.get_password_hash(data.new_password)
    db.commit()
    # Older tokens are now invalid, so give this session a fresh one.
    return {"access_token": auth.token_for(current_admin), "token_type": "bearer"}
