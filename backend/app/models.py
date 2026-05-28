from datetime import datetime
from enum import Enum
from typing import Optional, List
from pydantic import BaseModel, Field
import uuid


class Category(str, Enum):
    OTP = "otp"
    TRANSACTION = "transaction"
    MARKETING = "marketing"
    PERSONAL = "personal"


class ExpenseCategory(str, Enum):
    GROCERY = "Grocery"
    DINING = "Dining"
    TRAVEL = "Travel"
    UTILITIES = "Utilities"
    RETAIL = "Retail"
    ENTERTAINMENT = "Entertainment"
    BILLS = "Bills"
    OTHER = "Other"


class Message(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    sender: str
    body: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    read: bool = False
    category: Category = Category.PERSONAL
    # Enrichment fields
    otp_code: Optional[str] = None
    amount: Optional[float] = None
    currency: Optional[str] = None
    merchant: Optional[str] = None
    expense_category: Optional[ExpenseCategory] = None
    direction: Optional[str] = None  # "debit" | "credit"


class MessageCreate(BaseModel):
    sender: str
    body: str
    timestamp: Optional[datetime] = None


class MessageUpdate(BaseModel):
    read: Optional[bool] = None


class ReplyRequest(BaseModel):
    body: str


class CategoryCount(BaseModel):
    category: str
    count: int
    unread: int


class CategoryTotal(BaseModel):
    category: str
    total: float
    count: int


class ExpenseSummary(BaseModel):
    month: str
    total: float
    transactions: int
    by_category: List[CategoryTotal]


class Preferences(BaseModel):
    auto_delete_otp: bool = True
    smart_categorization: bool = True
    rich_notifications: bool = True
    otp_retention_days: int = 30
