import asyncio
from prisma import Prisma


async def seed():
    db = Prisma()
    await db.connect()

    pharmacy1 = await db.pharmacy.create(
        data={
            "name": "MaryPharm Downtown",
            "address": "123 Main Street, Downtown",
            "phone": "+1-555-0101",
        }
    )
    pharmacy2 = await db.pharmacy.create(
        data={
            "name": "MaryPharm Westside",
            "address": "456 Oak Avenue, Westside",
            "phone": "+1-555-0102",
        }
    )
    pharmacy3 = await db.pharmacy.create(
        data={
            "name": "MaryPharm Central",
            "address": "789 Elm Boulevard, Central",
            "phone": "+1-555-0103",
        }
    )

    medications = []
    med_names = [
        "Amoxicillin", "Ibuprofen", "Acetaminophen", "Metformin",
        "Lisinopril", "Omeprazole", "Atorvastatin", "Amlodipine",
        "Ciprofloxacin", "Prednisone",
    ]
    for name in med_names:
        med = await db.medication.create(data={"name": name})
        medications.append(med)

    import random
    for pharmacy in [pharmacy1, pharmacy2, pharmacy3]:
        for med in medications:
            if random.random() > 0.3:
                await db.inventory.create(
                    data={
                        "pharmacyId": pharmacy.id,
                        "medicationId": med.id,
                        "stockQty": random.randint(0, 200),
                    }
                )

    print("Database seeded successfully!")
    print(f"Created 3 pharmacies, {len(medications)} medications, and inventory records.")
    print(f"\nPharmacy IDs for staff registration:")
    print(f"  Downtown: {pharmacy1.id}")
    print(f"  Westside: {pharmacy2.id}")
    print(f"  Central:  {pharmacy3.id}")

    await db.disconnect()


if __name__ == "__main__":
    asyncio.run(seed())
