import json

from sqlalchemy.orm import Session

from database import SessionLocal
from models import Entry


def seed_database():
    db: Session = SessionLocal()

    # Prevent duplicate seeding
    existing_entries = db.query(Entry).first()

    if existing_entries:
        print("Database already seeded.")
        db.close()
        return

    with open("sample_data.json", "r", encoding="utf-8") as file:
        data = json.load(file)

    for item in data:

        order_data = json.dumps(item.get("order"))
        delivery_data = json.dumps(item.get("delivery"))

        customer_name = "Unknown"

        if item.get("order") and item["order"].get("customer"):
            customer_name = item["order"]["customer"]

        elif item.get("delivery"):
            customer_name = "Delivery Only Entry"

        entry = Entry(
            customer_name=customer_name,
            match_type=item.get("match"),
            confidence=item.get("confidence", 0),
            status="pending",
            problem_summary=f"Match type: {item.get('match')}",
            notes="",
            order_data=order_data,
            delivery_data=delivery_data
        )

        db.add(entry)

    db.commit()
    db.close()

    print("Database seeded successfully.")