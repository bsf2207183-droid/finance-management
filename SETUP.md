# Setup Guide

## Tech Stack

- **Frontend:** React 18, Tailwind CSS, Chart.js, React Router v6, Axios
- **Backend:** Python, FastAPI, Uvicorn (ASGI server)
- **Database:** MongoDB with Motor (async driver)
- **Auth:** JWT via python-jose, password hashing via passlib/bcrypt
- **AI:** OpenAI GPT-3.5-turbo (optional)

---

## System Requirements

| Tool       | Minimum Version | Check Command         |
|------------|-----------------|-----------------------|
| Python     | 3.10            | `python --version`    |
| pip        | 21+             | `pip --version`       |
| Node.js    | 14              | `node --version`      |
| npm        | 6               | `npm --version`       |
| MongoDB    | 5+              | `mongod --version`    |

---

## Installing MongoDB

### Windows
Download the MongoDB Community Server installer from https://www.mongodb.com/try/download/community and run it.

After installation, create the data directory if it doesn't exist:
```bash
mkdir C:\data\db
mkdir C:\data\log
```

If the Windows service fails to start (common when env vars are unset), run MongoDB directly:
```bash
"C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" --dbpath C:\data\db --port 27017
```

### macOS
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

### Linux (Ubuntu/Debian)
```bash
sudo apt-get install -y mongodb
sudo systemctl start mongod
sudo systemctl enable mongod
```

---

## Backend Setup

```bash
cd backend

# Create a virtual environment (recommended)
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set up environment
cp .env.example .env
```

### Backend Dependencies (requirements.txt)

| Package              | Purpose                              |
|----------------------|--------------------------------------|
| fastapi              | Web framework                        |
| uvicorn[standard]    | ASGI server                          |
| motor                | Async MongoDB driver                 |
| pymongo              | MongoDB driver (used by motor)       |
| python-jose          | JWT encoding/decoding                |
| passlib[bcrypt]      | Password hashing                     |
| bcrypt               | bcrypt backend for passlib           |
| python-dotenv        | Load .env file                       |
| pydantic[email]      | Data validation and models           |
| pydantic-settings    | Settings from environment            |
| openai               | OpenAI API client (AI chat feature)  |
| python-multipart     | Form data parsing                    |

---

## Frontend Setup

```bash
cd frontend

# Install dependencies
npm install
```

### Key Frontend Dependencies

| Package           | Purpose                              |
|-------------------|--------------------------------------|
| react             | UI framework                         |
| react-router-dom  | Client-side routing                  |
| axios             | HTTP client for API calls            |
| chart.js          | Charts and graphs                    |
| react-chartjs-2   | React wrapper for Chart.js           |
| tailwindcss       | Utility-first CSS framework          |
| react-hot-toast   | Toast notifications                  |
| react-icons       | Icon library (Feather icons)         |
| jspdf             | PDF generation                       |
| jspdf-autotable   | PDF table generation                 |
| date-fns          | Date formatting utilities            |

---

## Environment Configuration

`backend/.env` (copy from `.env.example`):

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/personal-finance
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE_DAYS=30
OPENAI_API_KEY=your-openai-api-key-here
FRONTEND_URL=http://localhost:3000
```

**Notes:**
- `JWT_SECRET` — use a long random string in production
- `OPENAI_API_KEY` — optional; the chatbot works without it using rule-based responses
- `MONGODB_URI` — change to your Atlas URI for cloud deployment

---

## Verifying the Setup

After starting MongoDB and the backend:

```bash
# Health check
curl http://localhost:5000/api/health

# Expected response:
# {"success": true, "message": "Finance Management API is running"}
```

Then open http://localhost:3000 in your browser. Register a new account to get started.

---

## Production Build

```bash
# Build the React frontend
cd frontend
npm run build

# The build/ folder contains the static files
# Serve them via Nginx or any static file server
```

For the backend in production:
```bash
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 5000 --workers 4
```
