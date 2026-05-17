from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime
from openai import AsyncOpenAI
# openai v2 compatible
from models import ChatMessage
from auth import get_current_user
from database import get_db
from config import settings

router = APIRouter(prefix="/api/chat", tags=["chat"])

async def _get_finance_context(db, uid) -> str:
    """Build a finance summary string to give the AI context about the user's data."""
    now = datetime.utcnow()
    month_start = datetime(now.year, now.month, 1)

    async def agg(collection, match):
        r = await db[collection].aggregate([
            {"$match": match},
            {"$group": {"_id": None, "total": {"$sum": "$amount"}, "count": {"$sum": 1}}}
        ]).to_list(1)
        return r[0] if r else {"total": 0, "count": 0}

    async def by_cat(collection, match):
        return await db[collection].aggregate([
            {"$match": match},
            {"$group": {"_id": "$category", "total": {"$sum": "$amount"}}},
            {"$sort": {"total": -1}},
        ]).to_list(None)

    all_match_inc = {"user": uid}
    all_match_exp = {"user": uid}
    month_match_inc = {"user": uid, "date": {"$gte": month_start}}
    month_match_exp = {"user": uid, "date": {"$gte": month_start}}

    ti = await agg("incomes", all_match_inc)
    te = await agg("expenses", all_match_exp)
    mi = await agg("incomes", month_match_inc)
    me = await agg("expenses", month_match_exp)
    exp_cat = await by_cat("expenses", month_match_exp)
    inc_cat = await by_cat("incomes", month_match_inc)

    user = await db.users.find_one({"_id": uid})
    currency = user.get("currency", "USD") if user else "USD"
    budget = user.get("monthlyBudget", 0) if user else 0

    lines = [
        f"User currency: {currency}",
        f"Monthly budget: {budget} {currency}",
        f"--- ALL TIME ---",
        f"Total income: {ti['total']:.2f} {currency} ({ti['count']} transactions)",
        f"Total expenses: {te['total']:.2f} {currency} ({te['count']} transactions)",
        f"Net balance: {ti['total'] - te['total']:.2f} {currency}",
        f"--- THIS MONTH ({now.strftime('%B %Y')}) ---",
        f"Monthly income: {mi['total']:.2f} {currency}",
        f"Monthly expenses: {me['total']:.2f} {currency}",
        f"Monthly balance: {mi['total'] - me['total']:.2f} {currency}",
    ]
    if budget > 0:
        pct = (me['total'] / budget * 100) if budget else 0
        lines.append(f"Budget used: {pct:.1f}% of {budget} {currency}")

    if exp_cat:
        lines.append("Top expense categories this month:")
        for c in exp_cat[:5]:
            lines.append(f"  - {c['_id']}: {c['total']:.2f} {currency}")

    if inc_cat:
        lines.append("Income sources this month:")
        for c in inc_cat[:5]:
            lines.append(f"  - {c['_id']}: {c['total']:.2f} {currency}")

    return "\n".join(lines)


@router.post("/")
async def chat(body: ChatMessage, current_user=Depends(get_current_user)):
    if not settings.OPENAI_API_KEY:
        raise HTTPException(503, "OpenAI API key not configured. Add OPENAI_API_KEY to your .env file.")

    db = get_db()
    finance_ctx = await _get_finance_context(db, current_user["_id"])

    system_prompt = f"""You are a helpful personal finance assistant. You have access to the user's real financial data shown below. 
Use this data to give personalized, accurate answers. Be concise, friendly, and practical.
If asked about spending, budgets, savings, or financial advice, use the data provided.

USER FINANCIAL DATA:
{finance_ctx}

Today's date: {datetime.utcnow().strftime('%B %d, %Y')}
"""

    client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
    try:
        response = await client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": body.message},
            ],
            max_tokens=500,
            temperature=0.7,
        )
        reply = response.choices[0].message.content
        return {"success": True, "data": {"reply": reply}}
    except Exception as e:
        raise HTTPException(500, f"AI service error: {str(e)}")
