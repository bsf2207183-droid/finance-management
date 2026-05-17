from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime
from bson import ObjectId
from models import ProfileUpdateRequest, PasswordChangeRequest, DeleteAccountRequest
from auth import get_current_user, hash_password, verify_password
from database import get_db

router = APIRouter(prefix="/api/users", tags=["users"])

@router.get("/profile")
async def get_profile(current_user=Depends(get_current_user)):
    u = current_user
    return {
        "success": True,
        "data": {
            "user": {
                "id": str(u["_id"]),
                "name": u["name"],
                "email": u["email"],
                "currency": u.get("currency", "USD"),
                "monthlyBudget": u.get("monthlyBudget", 0),
                "profilePicture": u.get("profilePicture", ""),
                "lastLogin": u.get("lastLogin"),
                "createdAt": u.get("createdAt"),
                "updatedAt": u.get("updatedAt"),
            }
        },
    }

@router.put("/profile")
async def update_profile(body: ProfileUpdateRequest, current_user=Depends(get_current_user)):
    db = get_db()
    fields = {k: v for k, v in body.model_dump().items() if v is not None}
    fields["updatedAt"] = datetime.utcnow()
    await db.users.update_one({"_id": current_user["_id"]}, {"$set": fields})
    user = await db.users.find_one({"_id": current_user["_id"]})
    return {
        "success": True,
        "message": "Profile updated successfully",
        "data": {
            "user": {
                "id": str(user["_id"]),
                "name": user["name"],
                "email": user["email"],
                "currency": user.get("currency", "USD"),
                "monthlyBudget": user.get("monthlyBudget", 0),
                "profilePicture": user.get("profilePicture", ""),
            }
        },
    }

@router.put("/password")
async def change_password(body: PasswordChangeRequest, current_user=Depends(get_current_user)):
    db = get_db()
    user = await db.users.find_one({"_id": current_user["_id"]})
    if not verify_password(body.currentPassword, user["password"]):
        raise HTTPException(400, "Current password is incorrect")
    if verify_password(body.newPassword, user["password"]):
        raise HTTPException(400, "New password must be different from current password")
    await db.users.update_one(
        {"_id": current_user["_id"]},
        {"$set": {"password": hash_password(body.newPassword), "updatedAt": datetime.utcnow()}},
    )
    return {"success": True, "message": "Password changed successfully"}

@router.delete("/account")
async def delete_account(body: DeleteAccountRequest, current_user=Depends(get_current_user)):
    db = get_db()
    user = await db.users.find_one({"_id": current_user["_id"]})
    if not verify_password(body.password, user["password"]):
        raise HTTPException(400, "Password is incorrect")
    await db.users.update_one({"_id": current_user["_id"]}, {"$set": {"isActive": False}})
    return {"success": True, "message": "Account deactivated successfully"}

@router.get("/stats")
async def get_user_stats(current_user=Depends(get_current_user)):
    db = get_db()
    uid = current_user["_id"]
    now = datetime.utcnow()
    month_start = datetime(now.year, now.month, 1)

    async def total(collection, match):
        pipeline = [{"$match": match}, {"$group": {"_id": None, "total": {"$sum": "$amount"}, "count": {"$sum": 1}}}]
        result = await db[collection].aggregate(pipeline).to_list(1)
        return result[0] if result else {"total": 0, "count": 0}

    ti = await total("incomes", {"user": uid})
    te = await total("expenses", {"user": uid})
    mi = await total("incomes", {"user": uid, "date": {"$gte": month_start}})
    me = await total("expenses", {"user": uid, "date": {"$gte": month_start}})

    return {
        "success": True,
        "data": {
            "stats": {
                "totalIncome": ti["total"],
                "totalExpenses": te["total"],
                "currentBalance": ti["total"] - te["total"],
                "monthlyIncome": mi["total"],
                "monthlyExpenses": me["total"],
                "monthlyBalance": mi["total"] - me["total"],
                "totalTransactions": ti["count"] + te["count"],
                "monthlyTransactions": mi["count"] + me["count"],
            }
        },
    }
