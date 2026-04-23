from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.models import User


def create_user_service(name: str, email: str, db: Session):
    existing_user = db.query(User).filter(User.email == email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already exists")

    new_user = User(
        name=name,
        email=email
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return new_user


def get_users_service(db: Session):
    return db.query(User).all()