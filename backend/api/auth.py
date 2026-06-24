from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from core.auth import create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES
from core.config import get_settings
from datetime import timedelta

router = APIRouter(prefix="/api/auth", tags=["auth"])

class LoginRequest(BaseModel):
    username: str
    password: str

@router.post("/login")
async def login(req: LoginRequest):
    settings = get_settings()

    if settings.DEV_MODE:
        # Bypass strict auth
        user_id = req.username if req.username else "dev_user"
    else:
        if req.username == "admin" and req.password == "password":
            user_id = req.username
        else:
            raise HTTPException(status_code=401, detail="Invalid username or password")

    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user_id}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}
