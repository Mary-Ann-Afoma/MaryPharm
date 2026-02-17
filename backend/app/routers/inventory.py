from fastapi import APIRouter, Depends, HTTPException, status
from prisma import Prisma
from app.models import InventoryUpdateRequest, InventoryOut, MedicationOut, PharmacyOut, MessageResponse
from app.dependencies import get_db, get_current_user

router = APIRouter(tags=["Inventory"])


@router.post("/inventory/update", response_model=InventoryOut)
async def update_inventory(
    data: InventoryUpdateRequest,
    user=Depends(get_current_user),
    prisma: Prisma = Depends(get_db),
):
    if user.role not in ("ADMIN", "STAFF"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only pharmacy staff can update inventory",
        )

    if user.role == "STAFF" and user.pharmacyId != data.pharmacyId:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update inventory for your own pharmacy",
        )

    pharmacy = await prisma.pharmacy.find_unique(where={"id": data.pharmacyId})
    if not pharmacy:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Pharmacy not found",
        )

    medication = await prisma.medication.find_unique(where={"id": data.medicationId})
    if not medication:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Medication not found",
        )

    inventory = await prisma.inventory.upsert(
        where={
            "pharmacyId_medicationId": {
                "pharmacyId": data.pharmacyId,
                "medicationId": data.medicationId,
            }
        },
        data={
            "create": {
                "pharmacyId": data.pharmacyId,
                "medicationId": data.medicationId,
                "stockQty": data.newStock,
            },
            "update": {
                "stockQty": data.newStock,
            },
        },
        include={"medication": True, "pharmacy": True},
    )

    return InventoryOut(
        id=inventory.id,
        pharmacyId=inventory.pharmacyId,
        medicationId=inventory.medicationId,
        stockQty=inventory.stockQty,
        lastUpdated=inventory.lastUpdated,
        medication=MedicationOut(id=inventory.medication.id, name=inventory.medication.name) if inventory.medication else None,
        pharmacy=PharmacyOut(id=inventory.pharmacy.id, name=inventory.pharmacy.name, address=inventory.pharmacy.address, phone=inventory.pharmacy.phone) if inventory.pharmacy else None,
    )


@router.get("/inventory/{pharmacy_id}", response_model=list[InventoryOut])
async def get_pharmacy_inventory(
    pharmacy_id: str,
    prisma: Prisma = Depends(get_db),
):
    inventory_items = await prisma.inventory.find_many(
        where={"pharmacyId": pharmacy_id},
        include={"medication": True, "pharmacy": True},
        order={"lastUpdated": "desc"},
    )

    return [
        InventoryOut(
            id=inv.id,
            pharmacyId=inv.pharmacyId,
            medicationId=inv.medicationId,
            stockQty=inv.stockQty,
            lastUpdated=inv.lastUpdated,
            medication=MedicationOut(id=inv.medication.id, name=inv.medication.name) if inv.medication else None,
            pharmacy=PharmacyOut(id=inv.pharmacy.id, name=inv.pharmacy.name, address=inv.pharmacy.address, phone=inv.pharmacy.phone) if inv.pharmacy else None,
        )
        for inv in inventory_items
    ]
