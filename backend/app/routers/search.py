from fastapi import APIRouter, Depends, Query, HTTPException, status
from prisma import Prisma
from app.models import SearchResult, MedicationOut, PharmacyOut, PharmacyStockOut
from app.dependencies import get_db

router = APIRouter(tags=["Search"])


@router.get("/search", response_model=list[SearchResult])
async def search_medications(
    medication: str = Query(..., min_length=1, description="Medication name to search for"),
    prisma: Prisma = Depends(get_db),
):
    medications = await prisma.medication.find_many(
        where={
            "name": {
                "contains": medication,
                "mode": "insensitive",
            }
        },
        include={
            "inventory": {
                "include": {
                    "pharmacy": True,
                },
                "where": {
                    "stockQty": {"gt": 0},
                },
            }
        },
    )

    results = []
    for med in medications:
        pharmacies = []
        if med.inventory:
            for inv in med.inventory:
                pharmacies.append(
                    PharmacyStockOut(
                        pharmacy=PharmacyOut(
                            id=inv.pharmacy.id,
                            name=inv.pharmacy.name,
                            address=inv.pharmacy.address,
                            phone=inv.pharmacy.phone,
                        ),
                        stockQty=inv.stockQty,
                        lastUpdated=inv.lastUpdated,
                    )
                )

        results.append(
            SearchResult(
                medication=MedicationOut(id=med.id, name=med.name),
                pharmacies=pharmacies,
            )
        )

    return results
