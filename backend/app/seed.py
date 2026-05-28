"""Demo seed data — 21 SMS covering OTP / Transaction / Marketing / Personal."""
from datetime import datetime, timedelta, timezone


def _ago(**kw) -> datetime:
    return datetime.now(timezone.utc) - timedelta(**kw)


SEED_MESSAGES = [
    # ---- OTPs (5, including 1 expired >30 days) ----
    {"sender": "VK-HDFCBK", "body": "452198 is your OTP for HDFC NetBanking login. Valid for 10 mins. Do not share with anyone.", "timestamp": _ago(minutes=4)},
    {"sender": "AD-AMAZON", "body": "Your Amazon verification code is 738201. Do not share this code.", "timestamp": _ago(hours=2)},
    {"sender": "VM-PAYTM", "body": "OTP for your Paytm transaction of Rs.4500 is 901234. Valid for 5 minutes.", "timestamp": _ago(hours=8)},
    {"sender": "JK-ICICIB", "body": "664120 is the one-time password to authorize your transaction. Do not share.", "timestamp": _ago(days=3)},
    {"sender": "AX-FLPKRT", "body": "Use OTP 119988 to login to Flipkart. Code expires in 2 minutes.", "timestamp": _ago(days=34)},  # expired

    # ---- Bank transactions (10) ----
    {"sender": "VM-HDFCBK", "body": "Rs.1249.00 spent on HDFC Credit Card xx4521 at Swiggy on 27-May-26. Avl limit Rs.85,210.", "timestamp": _ago(hours=1)},
    {"sender": "AD-ICICIB", "body": "INR 4,560.00 debited from A/c xx7821 on 27-May-26 to BIGBASKET via UPI. Avl bal: Rs.42,118.", "timestamp": _ago(hours=5)},
    {"sender": "VK-AXISBK", "body": "Rs.890 paid to Uber from A/c xx2210 on 26-May-26. UPI Ref 432198765432.", "timestamp": _ago(days=1)},
    {"sender": "JM-SBIINB", "body": "Your A/c xx9123 debited by Rs.2199.00 on 25-May-26 at Amazon. Bal: Rs.1,12,400.", "timestamp": _ago(days=2)},
    {"sender": "VM-HDFCBK", "body": "Rs.349 spent on HDFC Debit Card at Netflix subscription on 25-May-26.", "timestamp": _ago(days=2, hours=4)},
    {"sender": "AD-PHONEPE", "body": "Payment of Rs.620 to Zomato successful via PhonePe UPI. Txn ID PZ123456.", "timestamp": _ago(days=3)},
    {"sender": "VK-AXISBK", "body": "Rs.1,899.00 debited from A/c xx2210 to Myntra on 23-May-26 via UPI.", "timestamp": _ago(days=5)},
    {"sender": "JM-SBIINB", "body": "Rs.1,400 paid for BESCOM electricity bill from A/c xx9123 on 22-May-26.", "timestamp": _ago(days=6)},
    {"sender": "VM-HDFCBK", "body": "Rs.499 charged on HDFC Card for Spotify Premium on 20-May-26.", "timestamp": _ago(days=8)},
    {"sender": "AD-ICICIB", "body": "INR 80,000.00 credited to A/c xx7821 - Salary May 2026. Avl bal: Rs.1,18,221.", "timestamp": _ago(days=27)},

    # ---- Marketing (3) ----
    {"sender": "BP-MYNTRA", "body": "FLAT 60% OFF on summer styles. Use code SUMMER60. Shop now! T&C apply. Unsubscribe: txt STOP.", "timestamp": _ago(hours=3)},
    {"sender": "BZ-SWIGGY", "body": "Hungry? Get 50% off your next order. Limited time offer! Order now on Swiggy.", "timestamp": _ago(days=1, hours=6)},
    {"sender": "BV-CRED", "body": "Exclusive deal: Earn 5% cashback on rent payments this month. Hurry, ends soon!", "timestamp": _ago(days=4)},

    # ---- Personal (3) ----
    {"sender": "+91 98xxxxxx12", "body": "Hey, are we still on for dinner tonight at 8?", "timestamp": _ago(hours=6)},
    {"sender": "+91 98xxxxxx45", "body": "Movie tickets booked. Meet at the theatre by 7:15.", "timestamp": _ago(days=2)},
    {"sender": "Mom", "body": "Don't forget to call Dad on his birthday tomorrow!", "timestamp": _ago(days=4)},
]
