from fastapi import APIRouter, HTTPException, Depends, Query
from datetime import datetime
from typing import Optional
from bson import ObjectId
from models import ExpenseCreate, ExpenseUpdate
from auth import get_current_user
from database import get_db
from utils import serialize, serialize_list

router = APIRouter(prefix="/api/expenses", tags=["expenses"])

CATEGORIES = [
    "Food & Dining","Transportation","Shopping","Entertainment",
    "Bills & Utilities","Healthcare","Education","Travel",
    "Housing","Insurance","Investment","Other",
]

@router.get("/categories/list")
async def get_categories():
    return {"success": True, "data": {"categories": CATEGORIES}}

@router.get("/summary/category")
async def summary_by_category(
    startDate: Optional[str] = None,
    endDate: Optional[str] = None,
    current_user=Depends(get_current_user),
):
    db = get_db()
    match = {"user": current_user["_id"]}
    if startDate and endDate:
        match["date"] = {"$gte": datetime.fromisoformat(startDate), "$lte": datetime.fromisoformat(endDate)}
    pipeline = [
        {"$match": match},
        {"$group": {"_id": "$category", "total": {"$sum": "$amount"}, "count": {"$sum": 1}}},
        {"$sort": {"total": -1}},
    ]
    result = await db.expenses.aggregate(pipeline).to_list(None)
    return {"success": True, "data": {"summary": result}}

@router.get("/summary/monthly/{year}")
async def monthly_expenses(year: int, current_user=Depends(get_current_user)):
    db = get_db()
    pipeline = [
        {"$match": {"user": current_user["_id"], "date": {"$gte": datetime(year, 1, 1), "$lt": datetime(year + 1, 1, 1)}}},
        {"$group": {"_id": {"$month": "$date"}, "total": {"$sum": "$amount"}, "count": {"$sum": 1}}},
    ]
    raw = await db.expenses.aggregate(pipeline).to_list(None)
    data = []
    for m in range(1, 13):
        found = next((r for r in raw if r["_id"] == m), None)
        data.append({"month": m, "total": found["total"] if found else 0, "count": found["count"] if found else 0})
    return {"success": True, "data": {"monthlyExpenses": data}}

@router.get("/")
async def get_expenses(
    page: int = 1,
    limit: int = 10,
    category: Optional[str] = None,
    startDate: Optional[str] = None,
    endDate: Optional[str] = None,
    sortBy: str = "date",
    sortOrder: str = "desc",
    current_user=Depends(get_current_user),
):
    db = get_db()
    match = {"user": current_user["_id"]}
    if category:
        match["category"] = category
    if startDate and endDate:
        match["date"] = {"$gte": datetime.fromisoformat(startDate), "$lte": datetime.fromisoformat(endDate)}

    sort_dir = -1 if sortOrder == "desc" else 1
    skip = (page - 1) * limit
    total = await db.expenses.count_documents(match)
    docs = await db.expenses.find(match).sort(sortBy, sort_dir).skip(skip).limit(limit).to_list(None)

    agg = await db.expenses.aggregate([{"$match": match}, {"$group": {"_id": None, "total": {"$sum": "$amount"}}}]).to_list(1)
    total_amount = agg[0]["total"] if agg else 0

    return {
        "success": True,
        "data": {
            "expenses": serialize_list(docs),
            "pagination": {
                "currentPage": page,
                "totalPages": -(-total // limit),
                "totalRecords": total,
                "hasNext": skip + len(docs) < total,
                "hasPrev": page > 1,
            },
            "summary": {"totalAmount": total_amount, "recordCount": len(docs)},
        },
    }

@router.get("/{expense_id}")
async def get_expense(expense_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    doc = await db.expenses.find_one({"_id": ObjectId(expense_id), "user": current_user["_id"]})
    if not doc:
        raise HTTPException(404, "Expense record not found")
    return {"success": True, "data": {"expense": serialize(doc)}}

@router.post("/", status_code=201)
async def create_expense(body: ExpenseCreate, current_user=Depends(get_current_user)):
    db = get_db()
    doc = body.model_dump()
    doc["user"] = current_user["_id"]
    doc["date"] = doc.get("date") or datetime.utcnow()
    doc["createdAt"] = datetime.utcnow()
    doc["updatedAt"] = datetime.utcnow()
    result = await db.expenses.insert_one(doc)
    doc["_id"] = result.inserted_id
    return {"success": True, "message": "Expense record created successfully", "data": {"expense": serialize(doc)}}

@router.put("/{expense_id}")
async def update_expense(expense_id: str, body: ExpenseUpdate, current_user=Depends(get_current_user)):
    db = get_db()
    fields = {k: v for k, v in body.model_dump().items() if v is not None}
    fields["updatedAt"] = datetime.utcnow()
    result = await db.expenses.find_one_and_update(
        {"_id": ObjectId(expense_id), "user": current_user["_id"]},
        {"$set": fields},
        return_document=True,
    )
    if not result:
        raise HTTPException(404, "Expense record not found")
    return {"success": True, "message": "Expense record updated successfully", "data": {"expense": serialize(result)}}

@router.delete("/{expense_id}")
async def delete_expense(expense_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    result = await db.expenses.find_one_and_delete({"_id": ObjectId(expense_id), "user": current_user["_id"]})
    if not result:
        raise HTTPException(404, "Expense record not found")
    return {"success": True, "message": "Expense record deleted successfully"}
