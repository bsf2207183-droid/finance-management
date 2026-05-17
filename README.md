# Finance Management App

A full-stack personal finance tracking application built with **React** (frontend) and **FastAPI + Python** (backend), using **MongoDB** as the database.

---

## Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Frontend  | React 18, Tailwind CSS, Chart.js, React Router  |
| Backend   | Python, FastAPI, Uvicorn                        |
| Database  | MongoDB (via Motor async driver)                |
| Auth      | JWT (python-jose), bcrypt (passlib)             |
| AI Chat   | OpenAI GPT-3.5-turbo                            |

---

## Features

- **Authentication** — Register, login, JWT-protected routes
- **Income Tracking** — Add, edit, delete income with categories (Salary, Freelance, Business, etc.), recurring support
- **Expense Tracking** — Add, edit, delete expenses with categories, payment methods, recurring support
- **Dashboard** — Financial overview with mood indicator, stat cards, charts, smart insights, budget tracker, and recent transactions timeline
- **Reports & Analytics** — Summary, monthly, yearly, and category reports with Chart.js visualizations; export to CSV and PDF
- **AI Chatbot** — Rule-based assistant for app navigation + OpenAI-powered financial advice using your real data
- **Profile Management** — Update name, currency (USD/EUR/GBP/INR/PKR/CAD/AUD/JPY), monthly budget limit, change password, delete account

---

## Project Structure

```
finance-management/
├── backend/
│   ├── routes/
│   │   ├── auth.py          # Register, login, /me, logout
│   │   ├── users.py         # Profile, password, stats
│   │   ├── expenses.py      # CRUD + category/monthly summaries
│   │   ├── income.py        # CRUD + category summaries
│   │   ├── reports.py       # Summary, monthly, yearly, category, balance-trend
│   │   └── chat.py          # AI chatbot (OpenAI GPT-3.5)
│   ├── main.py              # FastAPI app, CORS, error handlers
│   ├── auth.py              # JWT creation & verification, bcrypt
│   ├── config.py            # Pydantic settings (reads .env)
│   ├── database.py          # Motor async MongoDB client
│   ├── models.py            # Pydantic request/response models
│   ├── utils.py             # MongoDB document serializer
│   ├── requirements.txt
│   ├── .env                 # Your local env (not committed)
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── pages/           # Login, Register, Dashboard, Income, Expenses, Reports, Profile
│   │   ├── components/      # Layout, ChatBot, Charts, ProtectedRoute, etc.
│   │   ├── context/         # AuthContext, FinanceContext
│   │   ├── services/        # api.js (axios instance + all API calls)
│   │   └── utils/           # helpers.js (formatCurrency, exportToCSV, etc.)
│   ├── package.json
│   └── tailwind.config.js
├── package.json             # Root scripts for running both servers
└── README.md
```

---

## Prerequisites

- **Python 3.10+**
- **Node.js 14+** and npm
- **MongoDB** running on `localhost:27017`

---

## Setup & Running

### 1. Start MongoDB

MongoDB must be running before starting the backend.

**Windows (if installed as a service):**
```bash
net start MongoDB
```

**Windows (manual, if service config is broken):**
```bash
"C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath C:\data\db --port 27017
```

**macOS:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

### 2. Backend

```bash
cd backend

# Install dependencies (first time only)
pip install -r requirements.txt

# Copy and configure environment
cp .env.example .env
# Edit .env — set JWT_SECRET and optionally OPENAI_API_KEY

# Start the dev server
python -m uvicorn main:app --reload --port 5000
```

Backend runs at: http://localhost:5000  
API docs (auto-generated): http://localhost:5000/docs

### 3. Frontend

```bash
cd frontend

# Install dependencies (first time only)
npm install

# Start the dev server
npm start
```

Frontend runs at: http://localhost:3000

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and fill in:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/personal-finance
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE_DAYS=30
OPENAI_API_KEY=your-openai-api-key-here   # optional, enables AI chat
FRONTEND_URL=http://localhost:3000
```

> The AI chatbot works without an OpenAI key — it falls back to rule-based responses. To enable GPT-powered financial advice, add a valid `OPENAI_API_KEY`.

---

## API Endpoints

### Auth — `/api/auth`
| Method | Path        | Description              | Auth |
|--------|-------------|--------------------------|------|
| POST   | /register   | Create account           | No   |
| POST   | /login      | Login, returns JWT token | No   |
| GET    | /me         | Get current user         | Yes  |
| POST   | /logout     | Logout                   | Yes  |

### Users — `/api/users`
| Method | Path      | Description              | Auth |
|--------|-----------|--------------------------|------|
| GET    | /profile  | Get profile              | Yes  |
| PUT    | /profile  | Update name/currency/budget | Yes |
| PUT    | /password | Change password          | Yes  |
| DELETE | /account  | Deactivate account       | Yes  |
| GET    | /stats    | All-time & monthly stats | Yes  |

### Income — `/api/income`
| Method | Path                   | Description                  | Auth |
|--------|------------------------|------------------------------|------|
| GET    | /                      | List income (paginated)      | Yes  |
| POST   | /                      | Create income record         | Yes  |
| GET    | /{id}                  | Get single record            | Yes  |
| PUT    | /{id}                  | Update record                | Yes  |
| DELETE | /{id}                  | Delete record                | Yes  |
| GET    | /categories/list       | List income categories       | Yes  |
| GET    | /summary/category      | Totals grouped by category   | Yes  |

### Expenses — `/api/expenses`
| Method | Path                      | Description                    | Auth |
|--------|---------------------------|--------------------------------|------|
| GET    | /                         | List expenses (paginated)      | Yes  |
| POST   | /                         | Create expense record          | Yes  |
| GET    | /{id}                     | Get single record              | Yes  |
| PUT    | /{id}                     | Update record                  | Yes  |
| DELETE | /{id}                     | Delete record                  | Yes  |
| GET    | /categories/list          | List expense categories        | Yes  |
| GET    | /summary/category         | Totals grouped by category     | Yes  |
| GET    | /summary/monthly/{year}   | Monthly totals for a year      | Yes  |

### Reports — `/api/reports`
| Method | Path                    | Description                    | Auth |
|--------|-------------------------|--------------------------------|------|
| GET    | /summary                | Financial summary              | Yes  |
| GET    | /monthly/{year}/{month} | Monthly report with daily data | Yes  |
| GET    | /yearly/{year}          | Yearly report with monthly data| Yes  |
| GET    | /category               | Category breakdown             | Yes  |
| GET    | /balance-trend          | Balance trend over time        | Yes  |

### Chat — `/api/chat`
| Method | Path | Description                        | Auth |
|--------|------|------------------------------------|------|
| POST   | /    | Send message to AI assistant       | Yes  |

### Health
```
GET /api/health  →  { "success": true, "message": "Finance Management API is running" }
```

---

## Root npm Scripts

From the project root you can use:

```bash
npm run install-all      # pip install + npm install
npm run dev-backend      # Start FastAPI with --reload
npm run dev-frontend     # Start React dev server
npm run build-frontend   # Build React for production
```

---

## Troubleshooting

**MongoDB not connecting**
- Make sure MongoDB is running on port 27017 before starting the backend
- On Windows, the MongoDB service may fail if `%MONGO_DATA_PATH%` env var is not set — run `mongod.exe` directly with `--dbpath` instead

**Port already in use**
```bash
# Kill process on port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <pid> /F
```

**Frontend can't reach backend**
- Confirm backend is running on port 5000
- Check CORS — `FRONTEND_URL` in `.env` must match the frontend origin

**AI chat returns 503**
- Add a valid `OPENAI_API_KEY` to `backend/.env` and restart the backend
