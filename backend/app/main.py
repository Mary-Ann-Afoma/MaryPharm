import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from app.dependencies import db
from app.routers import auth_router, medications, pharmacies, inventory, search

load_dotenv()

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")


@asynccontextmanager
async def lifespan(app: FastAPI):
    await db.connect()
    yield
    await db.disconnect()


app = FastAPI(
    title="MaryPharm API",
    description="Pharmacy inventory management and medication search API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL, "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(medications.router)
app.include_router(pharmacies.router)
app.include_router(inventory.router)
app.include_router(search.router)


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "MaryPharm API"}
