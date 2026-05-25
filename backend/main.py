from datetime import datetime
import json
import csv

from io import StringIO, BytesIO

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, FileResponse

from reportlab.platypus import (
    SimpleDocTemplate,
    Table,
    TableStyle,
    Paragraph,
    Spacer
)

from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet

from sqlalchemy.orm import Session

from database import engine, Base, SessionLocal
from models import Entry
from seed import seed_database

app = FastAPI(
    title="Order Fulfillment Review API",
    description="Backend API for order fulfillment review system",
    version="1.0.0"
)

# CORS CONFIGURATION
# ✅ FIX 1: Replaced wildcard "https://*.vercel.app" (not supported by Starlette)
#            with your exact Vercel URL.
# ✅ FIX 2: Moved expose_headers into the middleware (not per-response headers).
#            Without this, browsers block Content-Disposition and file downloads fail.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "https://your-actual-app-name.vercel.app",  # 🔁 Replace with your real Vercel URL
    ],
    allow_credentials=True,
    allow_methods=["GET", "PATCH", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"],  # ✅ This is what makes file downloads work
)

# Create tables
Base.metadata.create_all(bind=engine)

# Seed database
seed_database()


@app.get("/")
def home():
    return {
        "message": "Order Fulfillment Review Backend Running"
    }


@app.get("/entries")
def get_entries(match_type: str = None, status: str = None):

    db: Session = SessionLocal()

    query = db.query(Entry)

    if match_type:
        query = query.filter(Entry.match_type == match_type)

    if status:
        query = query.filter(Entry.status == status)

    entries = query.all()

    result = []

    for entry in entries:
        result.append({
            "id": entry.id,
            "customer_name": entry.customer_name,
            "match_type": entry.match_type,
            "confidence": entry.confidence,
            "status": entry.status,
            "problem_summary": entry.problem_summary,
            "notes": entry.notes
        })

    db.close()

    return result


@app.get("/entries/{entry_id}")
def get_single_entry(entry_id: int):

    db: Session = SessionLocal()

    entry = db.query(Entry).filter(Entry.id == entry_id).first()

    if not entry:
        db.close()
        raise HTTPException(status_code=404, detail="Entry not found")

    result = {
        "id": entry.id,
        "customer_name": entry.customer_name,
        "match_type": entry.match_type,
        "confidence": entry.confidence,
        "status": entry.status,
        "problem_summary": entry.problem_summary,
        "notes": entry.notes,
        "reviewed_at": entry.reviewed_at,
        "order_data": json.loads(entry.order_data),
        "delivery_data": json.loads(entry.delivery_data)
    }

    db.close()

    return result


@app.patch("/entries/{entry_id}")
def update_entry(entry_id: int, payload: dict):

    db: Session = SessionLocal()

    entry = db.query(Entry).filter(Entry.id == entry_id).first()

    if not entry:
        db.close()
        raise HTTPException(status_code=404, detail="Entry not found")

    allowed_statuses = [
        "pending",
        "reviewed",
        "resolved",
        "escalated"
    ]

    if "status" in payload:

        if payload["status"] not in allowed_statuses:
            db.close()
            raise HTTPException(
                status_code=400,
                detail="Invalid status"
            )

        entry.status = payload["status"]

        entry.reviewed_at = datetime.now().isoformat()

    if "notes" in payload:
        entry.notes = payload["notes"]

    db.commit()
    db.refresh(entry)

    result = {
        "id": entry.id,
        "status": entry.status,
        "notes": entry.notes,
        "reviewed_at": entry.reviewed_at
    }

    db.close()

    return result


@app.get("/stats")
def get_stats():

    db: Session = SessionLocal()

    total = db.query(Entry).count()

    pending = db.query(Entry).filter(
        Entry.status == "pending"
    ).count()

    resolved = db.query(Entry).filter(
        Entry.status == "resolved"
    ).count()

    escalated = db.query(Entry).filter(
        Entry.status == "escalated"
    ).count()

    partial_matches = db.query(Entry).filter(
        Entry.match_type == "partial"
    ).count()

    db.close()

    return {
        "total_entries": total,
        "pending_reviews": pending,
        "resolved_entries": resolved,
        "escalated_entries": escalated,
        "partial_matches": partial_matches
    }


@app.get("/export/csv")
def export_csv():
    """
    Export all entries as CSV file.
    Handles streaming response properly for client downloads.
    """
    db: Session = SessionLocal()

    try:
        entries = db.query(Entry).all()

        output = StringIO()
        writer = csv.writer(output)

        writer.writerow([
            "Entry ID",
            "Customer",
            "Match Type",
            "Confidence",
            "Status",
            "Notes",
            "Reviewed At"
        ])

        for entry in entries:
            writer.writerow([
                entry.id,
                entry.customer_name,
                entry.match_type,
                entry.confidence,
                entry.status,
                entry.notes or "",
                entry.reviewed_at or ""
            ])

        output.seek(0)
        csv_data = output.getvalue()

        # ✅ FIX 3: Removed "Access-Control-Expose-Headers" from here —
        #           it belongs in the CORS middleware (already set above), not per-response.
        return StreamingResponse(
            iter([csv_data]),
            media_type="text/csv; charset=utf-8",
            headers={
                "Content-Disposition": "attachment; filename=review_report.csv",
            }
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to export CSV: {str(e)}"
        )
    finally:
        db.close()


@app.get("/export/pdf")
def export_pdf():
    """
    Export all entries as PDF file.
    Handles streaming response properly for client downloads.
    """
    db: Session = SessionLocal()

    try:
        entries = db.query(Entry).all()

        buffer = BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            title="Order Fulfillment Review Report"
        )

        elements = []
        styles = getSampleStyleSheet()

        title = Paragraph(
            "Order Fulfillment Review Report",
            styles["Heading1"]
        )

        elements.append(title)
        elements.append(Spacer(1, 12))

        # Create report timestamp
        report_date = Paragraph(
            f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
            styles["Normal"]
        )
        elements.append(report_date)
        elements.append(Spacer(1, 12))

        table_data = [[
            "ID",
            "Customer",
            "Match",
            "Status",
            "Confidence"
        ]]

        for entry in entries:
            table_data.append([
                str(entry.id),
                entry.customer_name[:20],  # Truncate for better formatting
                entry.match_type,
                entry.status,
                str(entry.confidence)
            ])

        table = Table(table_data, colWidths=[30, 120, 70, 70, 70])

        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.grey),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.whitesmoke),
            ("GRID", (0, 0), (-1, -1), 1, colors.black),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, 0), 10),
            ("BOTTOMPADDING", (0, 0), (-1, 0), 12),
            ("FONTSIZE", (0, 1), (-1, -1), 8),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.lightgrey]),
        ]))

        elements.append(table)

        doc.build(elements)
        buffer.seek(0)

        # ✅ FIX 3: Removed "Access-Control-Expose-Headers" from here —
        #           it belongs in the CORS middleware (already set above), not per-response.
        return StreamingResponse(
            iter([buffer.getvalue()]),
            media_type="application/pdf",
            headers={
                "Content-Disposition": "attachment; filename=review_report.pdf",
                "Cache-Control": "no-cache",
            }
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to export PDF: {str(e)}"
        )
    finally:
        db.close()