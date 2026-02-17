from fastapi import APIRouter, HTTPException, status, Depends
from prisma import Prisma
from app.auth import hash_password, verify_password, create_access_token
from app.models import RegisterRequest, LoginRequest, TokenResponse, UserOut
from app.dependencies import get_db

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(data: RegisterRequest, prisma: Prisma = Depends(get_db)):
    existing = await prisma.user.find_unique(where={"email": data.email})
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    if data.pharmacyId:
        pharmacy = await prisma.pharmacy.find_unique(where={"id": data.pharmacyId})
        if not pharmacy:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Pharmacy not found",
            )

    user = await prisma.user.create(
        data={
            "email": data.email,
            "passwordHash": hash_password(data.password),
            "name": data.name,
            "role": data.role.value,
            "pharmacyId": data.pharmacyId,
        }
    )

    token = create_access_token({"sub": user.id, "role": user.role, "pharmacyId": user.pharmacyId})

    return TokenResponse(
        access_token=token,
        user=UserOut(
            id=user.id,
            email=user.email,
            name=user.name,
            role=user.role,
            pharmacyId=user.pharmacyId,
        ),
    )


@router.post("/login", response_model=TokenResponse)
async def login(data: LoginRequest, prisma: Prisma = Depends(get_db)):
    user = await prisma.user.find_unique(where={"email": data.email})
    if not user or not verify_password(data.password, user.passwordHash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    token = create_access_token({"sub": user.id, "role": user.role, "pharmacyId": user.pharmacyId})

    return TokenResponse(
        access_token=token,
        user=UserOut(
            id=user.id,
            email=user.email,
            name=user.name,
            role=user.role,
            pharmacyId=user.pharmacyId,
        ),
    )
