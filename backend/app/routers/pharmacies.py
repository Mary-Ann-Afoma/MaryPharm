from fastapi import APIRouter, Depends, HTTPException, status
from prisma import Prisma
from app.models import PharmacyOut, PharmacyDetailOut, InventoryOut, MedicationOut
from app.dependencies import get_db

router = APIRouter(tags=["Pharmacies"])


@router.get("/pharmacies", response_model=list[PharmacyOut])
async def list_pharmacies(prisma: Prisma = Depends(get_db)):
    pharmacies = await prisma.pharmacy.find_many(order={"name": "asc"})
    return [
        PharmacyOut(id=p.id, name=p.name, address=p.address, phone=p.phone)
        for p in pharmacies
    ]


@router.get("/pharmacies/{pharmacy_id}", response_model=PharmacyDetailOut)
async def get_pharmacy(pharmacy_id: str, prisma: Prisma = Depends(get_db)):
    pharmacy = await prisma.pharmacy.find_unique(
        where={"id": pharmacy_id},
        include={"inventory": {"include": {"medication": True}}},
    )
    if not pharmacy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pharmacy not found",
        )

    inventory_items = []
    if pharmacy.inventory:
        for inv in pharmacy.inventory:
            inventory_items.append(
                InventoryOut(
                    id=inv.id,
                    pharmacyId=inv.pharmacyId,
                    medicationId=inv.medicationId,
                    stockQty=inv.stockQty,
                    lastUpdated=inv.lastUpdated,
                    medication=MedicationOut(id=inv.medication.id, name=inv.medication.name) if inv.medication else None,
                )
            )

    return PharmacyDetailOut(
        id=pharmacy.id,
        name=pharmacy.name,
        address=pharmacy.address,
        phone=pharmacy.phone,
        inventory=inventory_items,
    )
