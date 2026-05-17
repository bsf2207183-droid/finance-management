# Personal Finance Tracking App - Quick Start Guide

## 🚀 Quick Setup (5 minutes)

### Prerequisites Check
Ensure you have these installed:
- ✅ **Node.js** (v14+): `node --version`
- ✅ **MongoDB**: `mongod --version`
- ✅ **npm**: `npm --version`

### 1. Install Dependencies
```bash
# Install all dependencies for both frontend and backend
npm run install-all
```

### 2. Setup Environment
```bash
# Copy environment template
cd backend
cp .env.example .env
```

**Edit `backend/.env` file:**
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/personal-finance
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=30d
```

### 3. Start MongoDB
**Windows:**
```bash
# Start MongoDB service
net start MongoDB
# OR run manually
mongod
```

**macOS:**
```bash
# Using Homebrew
brew services start mongodb-community
# OR run manually
mongod --config /usr/local/etc/mongod.conf
```

**Linux:**
```bash
# Using systemd
sudo systemctl start mongod
# OR run manually
mongod
```

### 4. Create Sample Data (Optional)
```bash
# Create sample user and transactions
npm run sample-data
```

This creates a demo user:
- **Email**: john@example.com
- **Password**: password123

### 5. Start the Application
```bash
# Start both backend and frontend simultaneously
npm run dev
```

**OR start them separately:**

Terminal 1 (Backend):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend):
```bash
cd frontend
npm start
```

### 6. Access the Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health

---

## 🎯 Application Features

### ✨ Authentication
- [x] User registration with validation
- [x] Secure login with JWT tokens
- [x] Password hashing with bcrypt
- [x] Protected routes

### 💰 Financial Management
- [x] **Income Tracking**
  - Add, edit, delete income records
  - Categories: Salary, Freelance, Business, Investment, etc.
  - Recurring income support
  - Date-based filtering

- [x] **Expense Tracking**
  - Add, edit, delete expense records
  - Categories: Food, Transportation, Shopping, etc.
  - Payment method tracking
  - Recurring expenses support

### 📊 Dashboard & Analytics
- [x] **Dashboard Overview**
  - Total income, expenses, and balance
  - Recent transactions
  - Monthly/yearly summaries
  - Quick action buttons

- [x] **Reports & Charts**
  - Financial summary reports
  - Monthly and yearly reports
  - Category-wise analysis
  - Income vs expense comparison
  - Balance trend analysis

### 📈 Data Export
- [x] **CSV Export**
  - Export income/expense data
  - Export financial reports
  - Custom date range filtering

- [x] **PDF Reports**
  - Generate PDF reports
  - Professional formatting
  - Summary statistics

### 👤 Profile Management
- [x] **User Settings**
  - Update profile information
  - Change password securely
  - Set currency preferences
  - Monthly budget limits

---

## 🛠️ Development Commands

### Backend Commands
```bash
cd backend

# Start development server with auto-reload
npm run dev

# Start production server
npm start

# Create sample data
node scripts/createSampleData.js create

# Reset database with fresh sample data
node scripts/createSampleData.js reset

# Clear all data
node scripts/createSampleData.js clear
```

### Frontend Commands
```bash
cd frontend

# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

### Root Level Commands
```bash
# Install all dependencies
npm run install-all

# Start both servers in development mode
npm run dev

# Create sample data
npm run sample-data

# Reset database
npm run reset-data

# Complete setup (install + sample data)
npm run setup
```

---

## 🧪 Testing the Application

### 1. API Testing
Test backend endpoints using curl or Postman:

```bash
# Health check
curl http://localhost:5000/api/health

# Register new user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

### 2. Frontend Testing
1. Open http://localhost:3000
2. Register a new account or use sample credentials
3. Test all features:
   - Add income/expense records
   - View dashboard
   - Generate reports
   - Export data
   - Update profile

---

## 📁 Project Structure

```
personal-finance-app/
├── backend/                    # Node.js/Express API
│   ├── config/                # Database configuration
│   ├── controllers/           # Route handlers
│   │   ├── authController.js  # Authentication logic
│   │   ├── userController.js  # User management
│   │   ├── incomeController.js # Income operations
│   │   ├── expenseController.js # Expense operations
│   │   └── reportController.js # Reports & analytics
│   ├── middleware/            # Custom middleware
│   │   ├── auth.js           # JWT authentication
│   │   ├── errorHandler.js   # Error handling
│   │   └── validation.js     # Input validation
│   ├── models/               # MongoDB schemas
│   │   ├── User.js          # User model
│   │   ├── Income.js        # Income model
│   │   └── Expense.js       # Expense model
│   ├── routes/              # API routes
│   │   ├── auth.js         # Auth routes
│   │   ├── users.js        # User routes
│   │   ├── income.js       # Income routes
│   │   ├── expenses.js     # Expense routes
│   │   └── reports.js      # Report routes
│   ├── scripts/            # Utility scripts
│   │   └── createSampleData.js # Sample data generator
│   ├── utils/              # Helper functions
│   │   └── sampleData.js   # Sample data definitions
│   ├── .env.example        # Environment template
│   ├── package.json        # Backend dependencies
│   └── server.js           # Main server file
├── frontend/                  # React.js application
│   ├── public/               # Static assets
│   ├── src/                  # React source code
│   │   ├── components/       # Reusable components
│   │   │   ├── Layout.js     # Main layout wrapper
│   │   │   ├── LoadingSpinner.js # Loading component
│   │   │   └── ProtectedRoute.js # Route protection
│   │   ├── context/          # React Context providers
│   │   │   ├── AuthContext.js # Authentication state
│   │   │   └── FinanceContext.js # Financial data state
│   │   ├── pages/            # Page components
│   │   │   ├── Login.js      # Login page
│   │   │   ├── Register.js   # Registration page
│   │   │   ├── Dashboard.js  # Main dashboard
│   │   │   ├── Income.js     # Income management
│   │   │   ├── Expenses.js   # Expense management
│   │   │   ├── Reports.js    # Reports & analytics
│   │   │   └── Profile.js    # User profile
│   │   ├── services/         # API integration
│   │   │   └── api.js        # API client
│   │   ├── utils/            # Helper functions
│   │   │   └── helpers.js    # Utility functions
│   │   ├── App.js            # Main app component
│   │   ├── index.js          # React entry point
│   │   └── index.css         # Global styles
│   ├── package.json          # Frontend dependencies
│   └── tailwind.config.js    # Tailwind CSS config
├── package.json              # Root package.json
├── README.md                 # Project documentation
├── SETUP.md                  # Detailed setup guide
└── RUN_INSTRUCTIONS.md       # This file
```

---

## 🔧 Troubleshooting

### Common Issues

#### MongoDB Connection Error
```
Error: MongoNetworkError: failed to connect to server
```
**Solution**: Ensure MongoDB is running
```bash
# Check if MongoDB is running
ps aux | grep mongod

# Start MongoDB
mongod
```

#### Port Already in Use
```
Error: EADDRINUSE: address already in use :::5000
```
**Solution**: Kill the process or change port
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or change PORT in backend/.env
PORT=5001
```

#### Frontend Build Errors
**Solution**: Clear cache and reinstall
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

#### JWT Authentication Issues
**Solution**: Clear browser storage
```javascript
// In browser console
localStorage.clear();
sessionStorage.clear();
```

### Environment-Specific Issues

#### Windows
- Use Command Prompt as Administrator
- Install windows-build-tools if needed:
  ```bash
  npm install -g windows-build-tools
  ```

#### macOS
- Install Xcode Command Line Tools:
  ```bash
  xcode-select --install
  ```

#### Linux
- Install build essentials:
  ```bash
  sudo apt-get install build-essential
  ```

---

## 🚀 Production Deployment

### 1. Build Frontend
```bash
cd frontend
npm run build
```

### 2. Environment Variables
Set production environment variables:
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb://your-production-db-uri
JWT_SECRET=your-super-secure-production-secret
```

### 3. Process Manager
Use PM2 for production:
```bash
npm install -g pm2
cd backend
pm2 start server.js --name finance-app
pm2 startup
pm2 save
```

### 4. Reverse Proxy
Configure Nginx:
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/password` - Change password
- `GET /api/users/stats` - Get user statistics

### Income
- `GET /api/income` - Get income records
- `POST /api/income` - Create income record
- `PUT /api/income/:id` - Update income record
- `DELETE /api/income/:id` - Delete income record
- `GET /api/income/categories/list` - Get income categories

### Expenses
- `GET /api/expenses` - Get expense records
- `POST /api/expenses` - Create expense record
- `PUT /api/expenses/:id` - Update expense record
- `DELETE /api/expenses/:id` - Delete expense record
- `GET /api/expenses/categories/list` - Get expense categories

### Reports
- `GET /api/reports/summary` - Financial summary
- `GET /api/reports/monthly/:year/:month` - Monthly report
- `GET /api/reports/yearly/:year` - Yearly report
- `GET /api/reports/category` - Category analysis
- `GET /api/reports/balance-trend` - Balance trend

---

## 🎉 Success!

If everything is working correctly, you should see:

1. ✅ Backend running on http://localhost:5000
2. ✅ Frontend running on http://localhost:3000
3. ✅ MongoDB connected successfully
4. ✅ Sample data loaded (if created)
5. ✅ Login working with sample credentials

**Sample Login Credentials:**
- Email: john@example.com
- Password: password123

Enjoy your Personal Finance Tracking Application! 🎯💰📊