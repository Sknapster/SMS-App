"""Rule-based SMS classifier and enrichment engine.

Classifies SMS into: otp | transaction | marketing | personal
Extracts: otp_code, amount, currency, merchant, expense_category, direction
"""
import re
from typing import Optional, Tuple, Dict
from .models import Category, ExpenseCategory


# ---------------------------- OTP detection ----------------------------
OTP_KEYWORDS = re.compile(
    r"\b(otp|one[\s-]?time|verification\s*code|security\s*code|auth\s*code|"
    r"passcode|access\s*code|login\s*code|do\s*not\s*share)\b",
    re.IGNORECASE,
)
OTP_NUMBER = re.compile(r"\b(\d{4,8})\b")


# ------------------------- Transaction detection -----------------------
DEBIT_KEYWORDS = re.compile(
    r"\b(debited|spent|paid|purchase|withdrawn|charged|debit|sent\s+to|"
    r"transferred\s+to|payment\s+of)\b",
    re.IGNORECASE,
)
CREDIT_KEYWORDS = re.compile(
    r"\b(credited|received|deposit|refund|cashback|salary|added\s+to)\b",
    re.IGNORECASE,
)
AMOUNT_RE = re.compile(
    r"(?:rs\.?|inr|₹|\$|usd|eur|€)\s?([0-9]{1,3}(?:[,0-9]{0,12})(?:\.[0-9]{1,2})?)",
    re.IGNORECASE,
)
ACCOUNT_RE = re.compile(r"\b(a/?c|acct|account|card)\b", re.IGNORECASE)


# Bank / payment senders (Indian + global)
BANK_SENDERS = {
    "HDFC", "HDFCBK", "ICICI", "ICICIB", "SBI", "SBIINB", "AXIS", "AXISBK",
    "KOTAK", "KOTAKB", "YESBNK", "PNB", "BOB", "CITIBANK", "STANCH",
    "PAYTM", "PHONEPE", "GPAY", "AMAZONPAY", "BHIM", "MOBIKWIK",
    "AMEX", "VISA", "MASTERCARD", "RBLBNK", "INDUSB", "FEDBNK",
}


# ------------------------ Marketing detection --------------------------
MARKETING_KEYWORDS = re.compile(
    r"\b(offer|sale|discount|deal|coupon|promo|% off|flat\s+\d+|"
    r"limited\s+time|hurry|exclusive|free\s+(delivery|trial)|cashback\s+offer|"
    r"shop\s+now|buy\s+now|t&c|terms\s+apply|unsubscribe)\b",
    re.IGNORECASE,
)


# ------------------- Expense category merchant map ---------------------
MERCHANT_MAP: Dict[ExpenseCategory, list] = {
    ExpenseCategory.GROCERY: [
        "bigbasket", "blinkit", "zepto", "grofers", "dmart", "instamart",
        "swiggy instamart", "reliance fresh", "more retail", "spencers",
        "natures basket", "licious", "fresh to home",
    ],
    ExpenseCategory.DINING: [
        "swiggy", "zomato", "dominos", "pizza hut", "kfc", "mcdonald",
        "starbucks", "cafe", "restaurant", "barbeque nation", "eatfit",
        "faasos", "behrouz", "freshmenu", "box8", "burger king", "subway",
        "dunkin", "chai point",
    ],
    ExpenseCategory.TRAVEL: [
        "uber", "ola", "rapido", "irctc", "indigo", "spicejet", "vistara",
        "air india", "makemytrip", "goibibo", "yatra", "ixigo", "redbus",
        "oyo", "treebo", "airbnb", "booking.com", "agoda", "metro",
        "fastag", "namma yatri", "bluedart",
    ],
    ExpenseCategory.UTILITIES: [
        "electricity", "bescom", "tata power", "adani electricity", "msedcl",
        "water bill", "bwssb", "gas bill", "indane", "hp gas", "bharat gas",
        "broadband", "act fibernet", "jiofiber", "airtel xstream",
    ],
    ExpenseCategory.BILLS: [
        "airtel", "jio", "vi postpaid", "vodafone", "bsnl", "rent",
        "credit card bill", "emi", "loan emi", "insurance premium",
        "lic", "hdfc life", "icici prudential", "policybazaar",
    ],
    ExpenseCategory.RETAIL: [
        "amazon", "flipkart", "myntra", "ajio", "nykaa", "meesho",
        "tata cliq", "snapdeal", "shoppers stop", "lifestyle", "westside",
        "h&m", "zara", "uniqlo", "decathlon", "croma", "reliance digital",
    ],
    ExpenseCategory.ENTERTAINMENT: [
        "netflix", "prime video", "hotstar", "disney+", "spotify", "youtube premium",
        "sony liv", "zee5", "jiocinema", "bookmyshow", "pvr", "inox",
        "apple music", "gaana", "wynk",
    ],
}

# Flatten for fast lookup
_MERCHANT_LOOKUP = [
    (kw.lower(), cat) for cat, kws in MERCHANT_MAP.items() for kw in kws
]


def _detect_otp(body: str) -> Optional[str]:
    if not OTP_KEYWORDS.search(body):
        return None
    # Find a 4-8 digit standalone number, prefer ones near keywords
    nums = OTP_NUMBER.findall(body)
    if not nums:
        return None
    # Prefer 6-digit codes, then any
    for n in nums:
        if 4 <= len(n) <= 8 and not n.startswith("0000"):
            return n
    return nums[0]


def _detect_amount(body: str) -> Tuple[Optional[float], Optional[str]]:
    m = AMOUNT_RE.search(body)
    if not m:
        return None, None
    raw = m.group(1).replace(",", "")
    try:
        amt = float(raw)
    except ValueError:
        return None, None
    sym = m.group(0)[: m.start(1) - m.start(0)].strip().lower()
    currency = "INR"
    if "$" in sym or "usd" in sym:
        currency = "USD"
    elif "€" in sym or "eur" in sym:
        currency = "EUR"
    return amt, currency


def _detect_merchant_and_category(
    body: str,
) -> Tuple[Optional[str], Optional[ExpenseCategory]]:
    low = body.lower()
    for keyword, cat in _MERCHANT_LOOKUP:
        if keyword in low:
            # Title-case the merchant name as detected
            return keyword.title(), cat
    return None, ExpenseCategory.OTHER


def _is_bank_sender(sender: str) -> bool:
    s = sender.upper()
    return any(b in s for b in BANK_SENDERS)


def classify(sender: str, body: str) -> dict:
    """Return enrichment dict to merge into a Message."""
    enrich: dict = {"category": Category.PERSONAL}

    # OTP wins if matched
    otp = _detect_otp(body)
    if otp:
        enrich["category"] = Category.OTP
        enrich["otp_code"] = otp
        return enrich

    # Marketing
    if MARKETING_KEYWORDS.search(body) and not _is_bank_sender(sender):
        enrich["category"] = Category.MARKETING
        return enrich

    # Transaction (amount + bank sender, OR amount + debit/credit verb)
    amt, cur = _detect_amount(body)
    has_txn_verb = bool(DEBIT_KEYWORDS.search(body) or CREDIT_KEYWORDS.search(body))
    if amt is not None and (_is_bank_sender(sender) or has_txn_verb or ACCOUNT_RE.search(body)):
        merchant, exp_cat = _detect_merchant_and_category(body)
        direction = "credit" if CREDIT_KEYWORDS.search(body) else "debit"
        enrich.update(
            category=Category.TRANSACTION,
            amount=amt,
            currency=cur,
            merchant=merchant,
            expense_category=exp_cat,
            direction=direction,
        )
        return enrich

    # Marketing fallback (promotional senders without amount)
    if MARKETING_KEYWORDS.search(body):
        enrich["category"] = Category.MARKETING

    return enrich
