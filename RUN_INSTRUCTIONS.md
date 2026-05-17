# Run Instructions

## Prerequisites

- Python 3.10+
- Node.js 14+ and npm
- MongoDB running on localhost:27017

---

## Step 1 — Start MongoDB

MongoDB must be running before the backend will start.

**Windows (service):**
```bash
net start MongoDB
```

**Windows (manual — use this if the service fails):**
```bash
"C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath C:\data\db --port 27017
```
> Create `C:\data\db` first if it doesn't exist: `mkdir C:\data\db`

**macOS:**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

---

## Step 2 — Backend (FastAPI / Python)

```bash
cd backend

# First time only — install Python dependencies
pip install -r requirements.txt

# Copy env file and configure it
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/personal-finance
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE_DAYS=30
OPENAI_API_KEY=your-openai-api-key-here
FRONTEND_URL=http://localhost:3000
```

Start the backend:
```bash
python -m uvicorn main:app --reload --port 5000
```

Verify it's running:
```
http://localhost:5000/api/health
```
Expected: `{ "success": true, "message": "Finance Management API is running" }`

Interactive API docs: http://localhost:5000/docs

---

## Step 3 — Frontend (React)

```bash
cd frontend

# First time only — install Node dependencies
npm install

# Start the dev server
npm start
```

App opens at: http://localhost:3000

---

## Running Both at Once (from project root)

```bash
# Install everything
npm run install-all

# Start backend (with auto-reload)
npm run dev-backend

# Start frontend (in a separate terminal)
npm run dev-frontend
```

---

## Stopping the Servers

- Backend: `Ctrl+C` in the terminal running uvicorn
- Frontend: `Ctrl+C` in the terminal running npm start
- MongoDB: `Ctrl+C` if running manually, or `net stop MongoDB` / `brew services stop mongodb-community`

---

## Common Issues

| Problem | Fix |
|---------|-----|
| `ServerSelectionTimeoutError` on backend start | MongoDB is not running — start it first |
| `uvicorn not recognized` | Use `python -m uvicorn` instead of `uvicorn` |
| Port 5000 already in use | Kill the process: `netstat -ano \| findstr :5000` then `taskkill /PID <pid> /F` |
| Frontend shows network error | Make sure backend is running on port 5000 |
| AI chat returns 503 | Add `OPENAI_API_KEY` to `backend/.env` and restart backend |
| MongoDB service won't start on Windows | Run `mongod.exe` directly with `--dbpath` (see Step 1) |
