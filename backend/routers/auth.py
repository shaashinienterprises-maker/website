from datetime import datetime, timezone

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request, Response

from lib.auth import (
    COOKIE_NAME,
    create_session,
    get_current_user,
    hash_password,
    new_user_id,
    verify_password,
)
from lib.db import db
from models.user import GoogleSessionIn, LoginIn, SignupIn, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])

EMERGENT_SESSION_URL = "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data"


def _public(doc: dict) -> UserOut:
    return UserOut(**{k: v for k, v in doc.items() if k not in ("_id", "password_hash", "created_at")})


@router.post("/signup", response_model=UserOut)
async def signup(body: SignupIn, response: Response):
    email = body.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=409, detail="An account with this email already exists")
    doc = {
        "user_id": new_user_id(),
        "email": email,
        "name": body.name.strip(),
        "phone": body.phone,
        "picture": None,
        "role": "customer",
        "password_hash": hash_password(body.password),
        "created_at": datetime.now(timezone.utc),
    }
    await db.users.insert_one(doc)
    await create_session(response, doc["user_id"])
    return _public(doc)


@router.post("/login", response_model=UserOut)
async def login(body: LoginIn, response: Response):
    doc = await db.users.find_one({"email": body.email.lower()})
    if not doc or not doc.get("password_hash") or not verify_password(body.password, doc["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    await create_session(response, doc["user_id"])
    return _public(doc)


@router.post("/google/session", response_model=UserOut)
async def google_session(body: GoogleSessionIn, response: Response):
    async with httpx.AsyncClient(timeout=15) as client:
        r = await client.get(EMERGENT_SESSION_URL, headers={"X-Session-ID": body.session_id})
    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Google sign-in failed")
    data = r.json()
    email = data["email"].lower()
    existing = await db.users.find_one({"email": email})
    if existing:
        await db.users.update_one(
            {"user_id": existing["user_id"]},
            {"$set": {"name": existing.get("name") or data.get("name"), "picture": data.get("picture")}},
        )
        doc = await db.users.find_one({"user_id": existing["user_id"]})
    else:
        doc = {
            "user_id": new_user_id(),
            "email": email,
            "name": data.get("name") or email.split("@")[0],
            "picture": data.get("picture"),
            "phone": None,
            "role": "customer",
            "created_at": datetime.now(timezone.utc),
        }
        await db.users.insert_one(doc)
    await create_session(response, doc["user_id"], token=data.get("session_token"))
    return _public(doc)


@router.get("/me", response_model=UserOut)
async def me(user: UserOut = Depends(get_current_user)):
    return user


@router.post("/logout")
async def logout(request: Request, response: Response):
    token = request.cookies.get(COOKIE_NAME)
    if token:
        await db.user_sessions.delete_one({"session_token": token})
    response.delete_cookie(COOKIE_NAME, path="/", secure=True, samesite="none")
    return {"ok": True}
