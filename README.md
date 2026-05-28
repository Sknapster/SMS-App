# Messages+ — Smart SMS & Expense Tracker

Samsung-inspired Android-style SMS app prototype with auto-categorization
and expense tracking. Built as a working **MVP across web/iOS/Android via
Expo** plus a real **FastAPI + MongoDB** backend that powers the
classification engine and expense aggregation.

> Inspired by [Yaata](https://yaata.en.uptodown.com/android/download).

## Highlights

- **Smart inbox** — horizontal pill tabs (All / OTP / Transactions /
  Marketing / Personal), unread badges, search, swipe-left-to-delete,
  long-press to confirm.
- **Conversation screen** — large OTP highlight card with
  *AUTO-DELETE IN 30 DAYS* countdown, transaction highlight card
  (amount + category), reply input, and notification-style quick actions
  (Reply / Mark read / Delete).
- **Notification Panel demo** — pixel-faithful preview of how Android
  renders Messages+ rich notifications with inline Reply / Mark read /
  Delete on the lockscreen.
- **Expenses dashboard** — monthly total + bento grid of category spend
  (Grocery, Dining, Travel, Utilities, Retail, Entertainment, Bills) with
  % bars; tap a tile to filter transactions.
- **Settings** — persistent toggles (auto-delete OTPs, smart
  categorization, rich notifications), manual OTP cleanup, demo reseed.
- **Rule-based classifier** — regex + 90+ merchant keywords across
  Indian banks, e-commerce, food delivery, travel, telco, OTT.

## Tech

| Layer    | Stack                                                      |
|----------|------------------------------------------------------------|
| Backend  | FastAPI · Motor · MongoDB · Pydantic v2                    |
| Frontend | Expo SDK 54 · React Native 0.76 · expo-router · Reanimated |
| Design   | Swiss / high-contrast monochrome, category accent colors    |

## Run locally

```bash
# Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # adjust MONGO_URL if needed
uvicorn app.main:app --reload --port 8000   # auto-seeds 21 demo SMS

# Frontend (in another shell)
cd frontend
npm install
EXPO_PUBLIC_API_BASE=http://localhost:8000 npx expo start
# press w for web, a for Android, i for iOS
```

## Native-Android delta (out of scope for this prototype)

Acting as the **default SMS app** with real lockscreen actions requires
native Kotlin code: `RoleManager.ROLE_SMS`, the `SMS_DELIVER` /
`READ_SMS` permissions, an `SmsReceiver`, and a `NotificationCompat`
builder using `MessagingStyle` + `RemoteInput`. The classification
engine, data model, and UI in this repo all transfer directly; only the
OS-level interception layer needs replacing.

## Smart business enhancement

**Monthly Spend Receipts** — schedule month-end emails containing a PDF
of categorized spend + top merchants. This drives weekly engagement and
opens upsell paths (premium analytics, credit insights, category-affiliate
cashback).

## Project layout

```
messages-plus/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI app + lifespan auto-seed
│   │   ├── classifier.py     # regex + merchant map
│   │   ├── seed.py           # 21 demo SMS
│   │   ├── models.py db.py config.py
│   │   └── routes/{messages,expenses,settings,admin}.py
│   └── requirements.txt
└── frontend/
    ├── app/
    │   ├── _layout.tsx       # Stack + floating pill bottom-nav
    │   ├── index.tsx         # Inbox
    │   ├── expenses.tsx      # Expenses dashboard
    │   ├── notifications.tsx # Notification Panel demo
    │   ├── settings.tsx
    │   └── conversation/[id].tsx
    ├── components/           # PillTabs, MessageRow, OtpCard, ...
    └── lib/{api,theme,types,format}.ts
```
