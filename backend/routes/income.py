from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime
from typing import Optional
from bson import ObjectId
from models import IncomeCreate, IncomeUpdate
from auth import get_current_user
from database import get_db
from utils import serialize, serialize_list

router = APIRouter(prefix="/api/income", tags=["income"])

CATEGORIES = ["Salary","Freelance","Business","Investment","Rental","Gift","Bonus","Other"]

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
    result = await db.incomes.aggregate(pipeline).to_list(None)
    return {"success": True, "data": {"summary": result}}

@router.get("/")
async def get_incomes(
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
    total = await db.incomes.count_documents(match)
    docs = await db.incomes.find(match).sort(sortBy, sort_dir).skip(skip).limit(limit).to_list(None)

    agg = await db.incomes.aggregate([{"$match": match}, {"$group": {"_id": None, "total": {"$sum": "$amount"}}}]).to_list(1)
    total_amount = agg[0]["total"] if agg else 0

    return {
        "success": True,
        "data": {
            "incomes": serialize_list(docs),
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

@router.get("/{income_id}")
async def get_income(income_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    doc = await db.incomes.find_one({"_id": ObjectId(income_id), "user": current_user["_id"]})
    if not doc:
        raise HTTPException(404, "Income record not found")
    return {"success": True, "data": {"income": serialize(doc)}}

@router.post("/", status_code=201)
async def create_income(body: IncomeCreate, current_user=Depends(get_current_user)):
    db = get_db()
    doc = body.model_dump()
    doc["user"] = current_user["_id"]
    doc["date"] = doc.get("date") or datetime.utcnow()
    doc["createdAt"] = datetime.utcnow()
    doc["updatedAt"] = datetime.utcnow()
    result = await db.incomes.insert_one(doc)
    doc["_id"] = result.inserted_id
    return {"success": True, "message": "Income record created successfully", "data": {"income": serialize(doc)}}

@router.put("/{income_id}")
async def update_income(income_id: str, body: IncomeUpdate, current_user=Depends(get_current_user)):
    db = get_db()
    fields = {k: v for k, v in body.model_dump().items() if v is not None}
    fields["updatedAt"] = datetime.utcnow()
    result = await db.incomes.find_one_and_update(
        {"_id": ObjectId(income_id), "user": current_user["_id"]},
        {"$set": fields},
        return_document=True,
    )
    if not result:
        raise HTTPException(404, "Income record not found")
    return {"success": True, "message": "Income record updated successfully", "data": {"income": serialize(result)}}

@router.delete("/{income_id}")
async def delete_income(income_id: str, current_user=Depends(get_current_user)):
    db = get_db()
    result = await db.incomes.find_one_and_delete({"_id": ObjectId(income_id), "user": current_user["_id"]})
    if not result:
        raise HTTPException(404, "Income record not found")
    return {"success": True, "message": "Income record deleted successfully"}
