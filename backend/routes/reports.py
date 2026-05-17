from fastapi import APIRouter, Depends
from datetime import datetime
from typing import Optional
from auth import get_current_user
from database import get_db

router = APIRouter(prefix="/api/reports", tags=["reports"])

async def _total(db, collection, match):
    pipeline = [{"$match": match}, {"$group": {"_id": None, "total": {"$sum": "$amount"}, "count": {"$sum": 1}}}]
    r = await db[collection].aggregate(pipeline).to_list(1)
    return r[0] if r else {"total": 0, "count": 0}

async def _by_category(db, collection, match):
    pipeline = [
        {"$match": match},
        {"$group": {"_id": "$category", "total": {"$sum": "$amount"}, "count": {"$sum": 1}}},
        {"$sort": {"total": -1}},
    ]
    return await db[collection].aggregate(pipeline).to_list(None)

def _build_match(uid, start=None, end=None):
    m = {"user": uid}
    if start and end:
        m["date"] = {"$gte": start, "$lte": end}
    elif start:
        m["date"] = {"$gte": start}
    elif end:
        m["date"] = {"$lte": end}
    return m

@router.get("/summary")
async def financial_summary(
    startDate: Optional[str] = None,
    endDate: Optional[str] = None,
    current_user=Depends(get_current_user),
):
    db = get_db()
    uid = current_user["_id"]
    start = datetime.fromisoformat(startDate) if startDate else None
    end = datetime.fromisoformat(endDate) if endDate else None
    match = _build_match(uid, start, end)

    ti = await _total(db, "incomes", match)
    te = await _total(db, "expenses", match)
    inc_cat = await _by_category(db, "incomes", match)
    exp_cat = await _by_category(db, "expenses", match)

    # recent transactions
    recent_inc = await db.incomes.find({"user": uid}).sort("date", -1).limit(10).to_list(None)
    recent_exp = await db.expenses.find({"user": uid}).sort("date", -1).limit(10).to_list(None)
    recent = sorted(
        [{"title": d["title"], "amount": d["amount"], "category": d["category"], "date": d.get("date"), "type": "income"} for d in recent_inc] +
        [{"title": d["title"], "amount": d["amount"], "category": d["category"], "date": d.get("date"), "type": "expense"} for d in recent_exp],
        key=lambda x: x["date"] or datetime.min, reverse=True
    )[:10]

    exp_total = te["total"]
    exp_cat_pct = [{"_id": c["_id"], "total": c["total"], "count": c["count"],
                    "percentage": round(c["total"] / exp_total * 100, 2) if exp_total else 0} for c in exp_cat]

    return {
        "success": True,
        "data": {
            "summary": {
                "totalIncome": ti["total"],
                "totalExpenses": te["total"],
                "netBalance": ti["total"] - te["total"],
                "totalTransactions": ti["count"] + te["count"],
                "incomeByCategory": inc_cat,
                "expensesByCategory": exp_cat_pct,
                "recentTransactions": recent,
            }
        },
    }

@router.get("/monthly/{year}/{month}")
async def monthly_report(year: int, month: int, current_user=Depends(get_current_user)):
    db = get_db()
    uid = current_user["_id"]
    start = datetime(year, month, 1)
    import calendar
    last_day = calendar.monthrange(year, month)[1]
    end = datetime(year, month, last_day, 23, 59, 59)
    match = _build_match(uid, start, end)

    ti = await _total(db, "incomes", match)
    te = await _total(db, "expenses", match)
    inc_cat = await _by_category(db, "incomes", match)
    exp_cat = await _by_category(db, "expenses", match)

    # daily breakdown
    daily_inc = await db.incomes.aggregate([
        {"$match": match},
        {"$group": {"_id": {"$dayOfMonth": "$date"}, "total": {"$sum": "$amount"}}},
    ]).to_list(None)
    daily_exp = await db.expenses.aggregate([
        {"$match": match},
        {"$group": {"_id": {"$dayOfMonth": "$date"}, "total": {"$sum": "$amount"}}},
    ]).to_list(None)

    daily = []
    for d in range(1, last_day + 1):
        inc = next((x["total"] for x in daily_inc if x["_id"] == d), 0)
        exp = next((x["total"] for x in daily_exp if x["_id"] == d), 0)
        daily.append({"day": d, "income": inc, "expenses": exp, "balance": inc - exp})

    return {
        "success": True,
        "data": {
            "report": {
                "period": {"year": year, "month": month, "startDate": start.isoformat(), "endDate": end.isoformat()},
                "summary": {"totalIncome": ti["total"], "totalExpenses": te["total"],
                            "netBalance": ti["total"] - te["total"], "totalTransactions": ti["count"] + te["count"]},
                "incomeByCategory": inc_cat,
                "expensesByCategory": exp_cat,
                "dailyData": daily,
            }
        },
    }

@router.get("/yearly/{year}")
async def yearly_report(year: int, current_user=Depends(get_current_user)):
    db = get_db()
    uid = current_user["_id"]
    start = datetime(year, 1, 1)
    end = datetime(year, 12, 31, 23, 59, 59)
    match = _build_match(uid, start, end)

    ti = await _total(db, "incomes", match)
    te = await _total(db, "expenses", match)
    inc_cat = await _by_category(db, "incomes", match)
    exp_cat = await _by_category(db, "expenses", match)

    monthly_inc = await db.incomes.aggregate([
        {"$match": match},
        {"$group": {"_id": {"$month": "$date"}, "total": {"$sum": "$amount"}, "count": {"$sum": 1}}},
    ]).to_list(None)
    monthly_exp = await db.expenses.aggregate([
        {"$match": match},
        {"$group": {"_id": {"$month": "$date"}, "total": {"$sum": "$amount"}, "count": {"$sum": 1}}},
    ]).to_list(None)

    monthly = []
    for m in range(1, 13):
        inc = next((x["total"] for x in monthly_inc if x["_id"] == m), 0)
        exp = next((x["total"] for x in monthly_exp if x["_id"] == m), 0)
        monthly.append({"month": m, "income": inc, "expenses": exp, "balance": inc - exp})

    return {
        "success": True,
        "data": {
            "report": {
                "period": {"year": year},
                "summary": {"totalIncome": ti["total"], "totalExpenses": te["total"],
                            "netBalance": ti["total"] - te["total"], "totalTransactions": ti["count"] + te["count"]},
                "monthlyData": monthly,
                "incomeByCategory": inc_cat,
                "expensesByCategory": exp_cat,
            }
        },
    }

@router.get("/category")
async def category_report(
    type: str = "expense",
    startDate: Optional[str] = None,
    endDate: Optional[str] = None,
    current_user=Depends(get_current_user),
):
    db = get_db()
    uid = current_user["_id"]
    start = datetime.fromisoformat(startDate) if startDate else None
    end = datetime.fromisoformat(endDate) if endDate else None
    match = _build_match(uid, start, end)
    collection = "incomes" if type == "income" else "expenses"
    data = await _by_category(db, collection, match)
    total = sum(x["total"] for x in data)
    report = [{"_id": x["_id"], "total": x["total"], "count": x["count"],
               "percentage": round(x["total"] / total * 100, 2) if total else 0} for x in data]
    return {"success": True, "data": {"categoryReport": report, "total": total, "type": type}}

@router.get("/balance-trend")
async def balance_trend(
    period: str = "monthly",
    startDate: Optional[str] = None,
    endDate: Optional[str] = None,
    current_user=Depends(get_current_user),
):
    db = get_db()
    uid = current_user["_id"]
    now = datetime.utcnow()
    start = datetime.fromisoformat(startDate) if startDate else datetime(now.year - 1, 1, 1)
    end = datetime.fromisoformat(endDate) if endDate else now

    trend = []
    if period == "monthly":
        cur = datetime(start.year, start.month, 1)
        while cur <= end:
            import calendar
            last = calendar.monthrange(cur.year, cur.month)[1]
            ms = datetime(cur.year, cur.month, 1)
            me = datetime(cur.year, cur.month, last, 23, 59, 59)
            m = _build_match(uid, ms, me)
            ti = await _total(db, "incomes", m)
            te = await _total(db, "expenses", m)
            trend.append({
                "period": f"{cur.year}-{str(cur.month).zfill(2)}",
                "income": ti["total"], "expenses": te["total"],
                "balance": ti["total"] - te["total"],
            })
            month = cur.month + 1
            year = cur.year + (1 if month > 12 else 0)
            cur = datetime(year, month % 12 or 12, 1)
    else:
        cur = start
        while cur <= end:
            ms = datetime(cur.year, cur.month, cur.day)
            me = datetime(cur.year, cur.month, cur.day, 23, 59, 59)
            m = _build_match(uid, ms, me)
            ti = await _total(db, "incomes", m)
            te = await _total(db, "expenses", m)
            trend.append({
                "date": cur.strftime("%Y-%m-%d"),
                "income": ti["total"], "expenses": te["total"],
                "balance": ti["total"] - te["total"],
            })
            from datetime import timedelta
            cur += timedelta(days=1)

    return {"success": True, "data": {"balanceTrend": trend, "period": period}}
