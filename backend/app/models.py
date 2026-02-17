from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime
from enum import Enum


class RoleEnum(str, Enum):
    ADMIN = "ADMIN"
    STAFF = "STAFF"


class RegisterRequest(BaseModel):
    email: str
    password: str = Field(min_length=6)
    name: str = Field(min_length=1)
    role: RoleEnum = RoleEnum.STAFF
    pharmacyId: Optional[str] = None


class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserOut"


class UserOut(BaseModel):
    id: str
    email: str
    name: str
    role: RoleEnum
    pharmacyId: Optional[str] = None


class PharmacyOut(BaseModel):
    id: str
    name: str
    address: str
    phone: str


class PharmacyDetailOut(BaseModel):
    id: str
    name: str
    address: str
    phone: str
    inventory: list["InventoryOut"] = []


class MedicationOut(BaseModel):
    id: str
    name: str


class InventoryOut(BaseModel):
    id: str
    pharmacyId: str
    medicationId: str
    stockQty: int
    lastUpdated: datetime
    pharmacy: Optional[PharmacyOut] = None
    medication: Optional[MedicationOut] = None


class InventoryUpdateRequest(BaseModel):
    pharmacyId: str
    medicationId: str
    newStock: int = Field(ge=0)


class SearchResult(BaseModel):
    medication: MedicationOut
    pharmacies: list["PharmacyStockOut"]


class PharmacyStockOut(BaseModel):
    pharmacy: PharmacyOut
    stockQty: int
    lastUpdated: datetime


class MessageResponse(BaseModel):
    message: str
