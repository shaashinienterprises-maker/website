from typing import Literal, Optional

from pydantic import BaseModel, EmailStr, Field

Role = Literal["customer", "admin"]


class UserOut(BaseModel):
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    phone: Optional[str] = None
    role: Role = "customer"


class SignupIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    phone: Optional[str] = None


class LoginIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1)


class GoogleSessionIn(BaseModel):
    session_id: str = Field(min_length=1)
