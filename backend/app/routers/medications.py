from fastapi import APIRouter, Depends, Query
from prisma import Prisma
from app.models import MedicationOut
from app.dependencies import get_db
from typing import Optional

router = APIRouter(tags=["Medications"])


@router.get("/medications", response_model=list[MedicationOut])
async def list_medications(
    inStock: Optional[bool] = Query(None, description="Filter medications that are in stock"),
    prisma: Prisma = Depends(get_db),
):
    if inStock:
        medications = await prisma.medication.find_many(
            where={
                "inventory": {
                    "some": {
                        "stockQty": {"gt": 0}
                    }
                }
            },
            order={"name": "asc"},
        )
    else:
        medications = await prisma.medication.find_many(order={"name": "asc"})

    return [
        MedicationOut(id=med.id, name=med.name)
        for med in medications
    ]
