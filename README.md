# Personal Finance Tracking Web Application

A complete web-based system for tracking income and expenses with charts, reports, and PDF export functionality.

## Technology Stack

- **Frontend**: React.js with React Router
- **Backend**: Node.js with Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Charts**: Chart.js with react-chartjs-2
- **PDF Export**: jsPDF
- **Styling**: Tailwind CSS
- **State Management**: React Context API

## Features

### Authentication
- User registration and login
- Password hashing with bcrypt
- JWT token-based authentication
- Protected routes

### Dashboard
- Total income and expenses overview
- Current balance calculation
- Monthly and yearly summaries
- Recent transactions display

### Income & Expense Management
- Add, edit, delete income/expense records
- Category-based organization
- Date-based tracking and filtering

### Reports & Charts
- Monthly/yearly income and expense reports
- Category-wise expense analysis
- Visual charts (Bar, Pie, Line)
- Income vs expense comparison

### Export Features
- PDF report generation
- CSV data export

### Profile & Settings
- User profile management
- Password change functionality
- Currency settings
- Monthly budget limits

## Project Structure

```
personal-finance-app/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Backend Setup
1. Navigate to backend directory: `cd backend`
2. Install dependencies: `npm install`
3. Create `.env` file with required environment variables
4. Start the server: `npm run dev`

### Frontend Setup
1. Navigate to frontend directory: `cd frontend`
2. Install dependencies: `npm install`
3. Start the development server: `npm start`

### Environment Variables
Create a `.env` file in the backend directory:
```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/personal-finance
JWT_SECRET=your-secret-key
```

## API Endpoints

### Authentication
- POST /api/auth/register - User registration
- POST /api/auth/login - User login

### Users
- GET /api/users/profile - Get user profile
- PUT /api/users/profile - Update user profile
- PUT /api/users/password - Change password

### Income
- GET /api/income - Get all income records
- POST /api/income - Create income record
- PUT /api/income/:id - Update income record
- DELETE /api/income/:id - Delete income record

### Expenses
- GET /api/expenses - Get all expense records
- POST /api/expenses - Create expense record
- PUT /api/expenses/:id - Update expense record
- DELETE /api/expenses/:id - Delete expense record

### Reports
- GET /api/reports/summary - Get financial summary
- GET /api/reports/monthly/:year/:month - Get monthly report
- GET /api/reports/yearly/:year - Get yearly report
- GET /api/reports/category - Get category-wise report

## Usage

1. Register a new account or login with existing credentials
2. Add your income and expense records
3. View dashboard for quick overview
4. Generate reports and charts for analysis
5. Export data as PDF or CSV
6. Manage profile and settings

## Deployment

To put the application online, you need to host both the backend API and the frontend build. Below is a generic workflow, and an example using Heroku.

### General Steps

1. **Build the frontend**
   ```bash
   cd frontend
   npm install            # if not already installed
   npm run build
   ```
   This creates a `build` folder with static files.

2. **Configure backend for production**
   - Ensure `backend/server.js` contains logic to serve the React build (it already does in this repo).
   - The code also sets `app.set('trust proxy', 1)` when in production so that
     rate limiting and secure cookies work correctly behind a proxy.
   - Set environment variables (`NODE_ENV=production`, `PORT`, `MONGODB_URI`, `JWT_SECRET`).
   - Optionally specify `FRONTEND_URL` (e.g. `https://app.example.com`) so
     CORS can whitelist it; otherwise the default domain is used.
   - Update CORS origin to your frontend domain if using separate hosts.

3. **Use a hosted MongoDB** (Atlas, etc.) and update `MONGODB_URI` accordingly.

4. **Choose a hosting provider** (Heroku, Render, Vercel/Netlify+API, DigitalOcean, AWS, etc.).
   - If using a single service for both API and frontend (Heroku/Render), deploy the entire repo and the server will serve the build.
   - If deploying frontend separately (Netlify/Vercel), point `api.js` in `frontend/src/services` to the deployed API URL.

5. **Deploy and verify**.

### Example: Heroku

```bash
# from repo root
heroku login
heroku create my-finance-app
# set config vars
heroku config:set NODE_ENV=production PORT=5000 \
  MONGODB_URI="<your-atlas-uri>" JWT_SECRET="<secret>"

# commit any changes and push
git add .
git commit -m "prepare for heroku deploy"
git push heroku main

# build will run automatically (Heroku detects Node.js)
# seed sample data if needed
heroku run "npm run sample-data" --app my-finance-app

# open the app
heroku open
```

If you prefer using separate service for frontend, deploy the build folder to Netlify/Vercel and update the API endpoint in `frontend/src/services/api.js`.

### Custom Domain & SSL

Most providers let you configure a custom domain and issue a free HTTPS certificate via Let's Encrypt.

### Notes

- Make sure to set `NODE_ENV=production` so React builds optimized assets and the server enables production settings.
- Monitor logs (`heroku logs --tail` or provider equivalent) and scale dynos/instances as needed.

Happy hosting!

## License

MIT License