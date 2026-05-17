from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime
from bson import ObjectId
from models import RegisterRequest, LoginRequest
from auth import hash_password, verify_password, create_token, get_current_user
from database import get_db
from utils import serialize

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/register", status_code=201)
async def register(body: RegisterRequest):
    db = get_db()
    if await db.users.find_one({"email": body.email}):
        raise HTTPException(400, "User already exists with this email")

    user_doc = {
        "name": body.name,
        "email": body.email,
        "password": hash_password(body.password),
        "currency": "USD",
        "monthlyBudget": 0,
        "profilePicture": "",
        "isActive": True,
        "lastLogin": None,
        "createdAt": datetime.utcnow(),
        "updatedAt": datetime.utcnow(),
    }
    result = await db.users.insert_one(user_doc)
    token = create_token(str(result.inserted_id))
    return {
        "success": True,
        "message": "User registered successfully",
        "data": {
            "user": {
                "id": str(result.inserted_id),
                "name": body.name,
                "email": body.email,
                "currency": "USD",
                "monthlyBudget": 0,
                "createdAt": user_doc["createdAt"].isoformat(),
                "lastLogin": None,
            },
            "token": token,
        },
    }

@router.post("/login")
async def login(body: LoginRequest):
    db = get_db()
    user = await db.users.find_one({"email": body.email})
    if not user or not verify_password(body.password, user["password"]):
        raise HTTPException(401, "Invalid credentials")
    if not user.get("isActive", True):
        raise HTTPException(401, "Account is deactivated")

    await db.users.update_one({"_id": user["_id"]}, {"$set": {"lastLogin": datetime.utcnow()}})
    token = create_token(str(user["_id"]))
    return {
        "success": True,
        "message": "Login successful",
        "data": {
            "user": {
                "id": str(user["_id"]),
                "name": user["name"],
                "email": user["email"],
                "currency": user.get("currency", "USD"),
                "monthlyBudget": user.get("monthlyBudget", 0),
            },
            "token": token,
        },
    }

@router.get("/me")
async def get_me(current_user=Depends(get_current_user)):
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
            }
        },
    }

@router.post("/logout")
async def logout(current_user=Depends(get_current_user)):
    return {"success": True, "message": "Logout successful"}
