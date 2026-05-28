# Messages+ Backend

FastAPI + Motor + MongoDB. Provides the SMS classification engine, message CRUD,
expense aggregation, and OTP retention policy.

## Run

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # adjust MONGO_URL if needed
uvicorn app.main:app --reload --port 8000
```

DB auto-seeds 21 demo messages on first boot.

## Endpoints

| Verb   | Path                               | Description                     |
|--------|------------------------------------|---------------------------------|
| GET    | `/messages`                        | list (filter by `category`, `q`)|
| GET    | `/messages/counts`                 | per-category count + unread     |
| GET    | `/messages/{id}`                   | fetch one                       |
| POST   | `/messages`                        | ingest SMS (runs classifier)    |
| PATCH  | `/messages/{id}`                   | partial update (e.g. `read`)    |
| POST   | `/messages/{id}/read`              | mark read                       |
| POST   | `/messages/{id}/reply`             | reply (notif-panel action)      |
| DELETE | `/messages/{id}`                   | delete                          |
| POST   | `/messages/cleanup-otp`            | delete OTPs older than 30d      |
| GET    | `/expenses/summary?month=YYYY-MM`  | total + per-category totals     |
| GET    | `/expenses/transactions`           | filter by `expense_category`    |
| GET    | `/preferences`                     | settings                        |
| PUT    | `/preferences`                     | save settings                   |
| POST   | `/admin/seed`                      | wipe + reseed demo data         |
| POST   | `/admin/reclassify`                | re-run classifier on all msgs   |

OpenAPI docs at `/docs`.
