from sqlalchemy import Column, Integer, String, Float, Text

from database import Base


class Entry(Base):

    __tablename__ = "entries"

    id = Column(Integer, primary_key=True, index=True)

    customer_name = Column(String)

    match_type = Column(String)

    confidence = Column(Float)

    status = Column(String, default="pending")

    problem_summary = Column(String)

    notes = Column(Text, nullable=True)

    reviewed_at = Column(String, nullable=True)

    order_data = Column(Text)

    delivery_data = Column(Text)