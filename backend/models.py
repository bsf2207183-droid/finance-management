from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

# ── Enums ──────────────────────────────────────────────────────────────────────

class CurrencyEnum(str, Enum):
    USD = "USD"; EUR = "EUR"; GBP = "GBP"; INR = "INR"
    PKR = "PKR"; CAD = "CAD"; AUD = "AUD"; JPY = "JPY"

class ExpenseCategory(str, Enum):
    food = "Food & Dining"; transport = "Transportation"; shopping = "Shopping"
    entertainment = "Entertainment"; bills = "Bills & Utilities"; health = "Healthcare"
    education = "Education"; travel = "Travel"; housing = "Housing"
    insurance = "Insurance"; investment = "Investment"; other = "Other"

class IncomeCategory(str, Enum):
    salary = "Salary"; freelance = "Freelance"; business = "Business"
    investment = "Investment"; rental = "Rental"; gift = "Gift"
    bonus = "Bonus"; other = "Other"

class RecurringType(str, Enum):
    weekly = "weekly"; monthly = "monthly"; yearly = "yearly"

class PaymentMethod(str, Enum):
    cash = "Cash"; credit = "Credit Card"; debit = "Debit Card"
    bank = "Bank Transfer"; digital = "Digital Wallet"; other = "Other"

# ── Auth ───────────────────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    name: str = Field(..., max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

# ── User ───────────────────────────────────────────────────────────────────────

class ProfileUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, max_length=50)
    currency: Optional[CurrencyEnum] = None
    monthlyBudget: Optional[float] = Field(None, ge=0)
    profilePicture: Optional[str] = None

class PasswordChangeRequest(BaseModel):
    currentPassword: str
    newPassword: str = Field(..., min_length=6)

class DeleteAccountRequest(BaseModel):
    password: str

# ── Expense ────────────────────────────────────────────────────────────────────

class ExpenseCreate(BaseModel):
    title: str = Field(..., max_length=100)
    amount: float = Field(..., gt=0)
    category: ExpenseCategory
    description: Optional[str] = Field(None, max_length=500)
    date: Optional[datetime] = None
    isRecurring: bool = False
    recurringType: Optional[RecurringType] = None
    paymentMethod: Optional[PaymentMethod] = None
    tags: Optional[List[str]] = []

class ExpenseUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=100)
    amount: Optional[float] = Field(None, gt=0)
    category: Optional[ExpenseCategory] = None
    description: Optional[str] = Field(None, max_length=500)
    date: Optional[datetime] = None
    isRecurring: Optional[bool] = None
    recurringType: Optional[RecurringType] = None
    paymentMethod: Optional[PaymentMethod] = None
    tags: Optional[List[str]] = None

# ── Income ─────────────────────────────────────────────────────────────────────

class IncomeCreate(BaseModel):
    title: str = Field(..., max_length=100)
    amount: float = Field(..., gt=0)
    category: IncomeCategory
    description: Optional[str] = Field(None, max_length=500)
    date: Optional[datetime] = None
    isRecurring: bool = False
    recurringType: Optional[RecurringType] = None
    tags: Optional[List[str]] = []

class IncomeUpdate(BaseModel):
    title: Optional[str] = Field(None, max_length=100)
    amount: Optional[float] = Field(None, gt=0)
    category: Optional[IncomeCategory] = None
    description: Optional[str] = Field(None, max_length=500)
    date: Optional[datetime] = None
    isRecurring: Optional[bool] = None
    recurringType: Optional[RecurringType] = None
    tags: Optional[List[str]] = None

# ── Chat ───────────────────────────────────────────────────────────────────────

class ChatMessage(BaseModel):
    message: str
