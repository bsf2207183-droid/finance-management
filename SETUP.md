# Personal Finance Tracking Application - Setup Guide

This guide will help you set up and run the Personal Finance Tracking Web Application on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed on your system:

- **Node.js** (v14.0.0 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download here](https://www.mongodb.com/try/download/community)
- **npm** or **yarn** package manager (comes with Node.js)
- **Git** (optional, for cloning the repository)

## Project Structure

```
personal-finance-app/
├── backend/                 # Node.js/Express backend
│   ├── config/             # Database configuration
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Custom middleware
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── utils/             # Utility functions
│   ├── .env.example       # Environment variables template
│   ├── package.json       # Backend dependencies
│   └── server.js          # Main server file
├── frontend/               # React.js frontend
│   ├── public/            # Static files
│   ├── src/               # React source code
│   │   ├── components/    # Reusable components
│   │   ├── context/       # React context providers
│   │   ├── pages/         # Page components
│   │   ├── services/      # API services
│   │   └── utils/         # Utility functions
│   ├── package.json       # Frontend dependencies
│   └── tailwind.config.js # Tailwind CSS configuration
├── README.md              # Project documentation
└── SETUP.md              # This setup guide
```

## Installation Steps

### 1. Clone or Download the Project

If you have Git installed:
```bash
git clone <repository-url>
cd personal-finance-app
```

Or download and extract the project files to your desired directory.

### 2. Backend Setup

#### 2.1. Navigate to Backend Directory
```bash
cd backend
```

#### 2.2. Install Dependencies
```bash
npm install
```

#### 2.3. Set Up Environment Variables
1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit the `.env` file with your configuration:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/personal-finance
   JWT_SECRET=your-super-secret-jwt-key-here-make-it-long-and-random
   JWT_EXPIRE=30d
   ```

   **Important**: Replace `your-super-secret-jwt-key-here-make-it-long-and-random` with a strong, unique secret key.

#### 2.4. Start MongoDB
Make sure MongoDB is running on your system:

**Windows:**
```bash
# If MongoDB is installed as a service
net start MongoDB

# Or run manually
mongod --dbpath "C:\data\db"
```

**macOS:**
```bash
# If installed via Homebrew
brew services start mongodb-community

# Or run manually
mongod --config /usr/local/etc/mongod.conf
```

**Linux:**
```bash
# If installed as a service
sudo systemctl start mongod

# Or run manually
mongod --dbpath /var/lib/mongodb
```

#### 2.5. Start the Backend Server
```bash
npm run dev
```

The backend server should start on `http://localhost:5000`. You should see:
```
Server running in development mode on port 5000
MongoDB connected successfully
```

### 3. Frontend Setup

#### 3.1. Open a New Terminal and Navigate to Frontend Directory
```bash
cd frontend
```

#### 3.2. Install Dependencies
```bash
npm install
```

#### 3.3. Start the Frontend Development Server
```bash
npm start
```

The frontend application should start on `http://localhost:3000` and automatically open in your browser.

## Creating Sample Data

To test the application with sample data, you can use the built-in sample data generator:

### Option 1: Using Node.js Script
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a sample data script:
   ```bash
   node -e "
   require('dotenv').config();
   const mongoose = require('mongoose');
   const { createSampleData } = require('./utils/sampleData');
   
   mongoose.connect(process.env.MONGODB_URI)
     .then(() => createSampleData())
     .then(() => {
       console.log('Sample data created successfully!');
       process.exit(0);
     })
     .catch(err => {
       console.error('Error:', err);
       process.exit(1);
     });
   "
   ```

### Option 2: Manual Registration
1. Open your browser and go to `http://localhost:3000`
2. Click "Create a new account"
3. Fill in the registration form:
   - Name: Your Name
   - Email: your-email@example.com
   - Password: password123 (or any password meeting requirements)
4. After registration, you can start adding your own income and expense records

### Sample User Credentials (if using sample data)
- **Email**: john@example.com
- **Password**: password123

## Verification Steps

### 1. Check Backend API
Visit `http://localhost:5000/api/health` in your browser. You should see:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 2. Check Frontend Application
Visit `http://localhost:3000` in your browser. You should see the login page.

### 3. Test Database Connection
Check if MongoDB is connected by looking at the backend console logs. You should see "MongoDB connected successfully".

## Troubleshooting

### Common Issues and Solutions

#### 1. MongoDB Connection Error
**Error**: `MongoNetworkError: failed to connect to server`

**Solutions**:
- Ensure MongoDB is running on your system
- Check if the MongoDB URI in `.env` is correct
- Try connecting to MongoDB using a GUI tool like MongoDB Compass

#### 2. Port Already in Use
**Error**: `EADDRINUSE: address already in use :::5000`

**Solutions**:
- Change the PORT in your `.env` file to a different port (e.g., 5001)
- Kill the process using the port: `lsof -ti:5000 | xargs kill -9` (macOS/Linux)

#### 3. Frontend Build Errors
**Error**: Various npm/dependency errors

**Solutions**:
- Delete `node_modules` and `package-lock.json`, then run `npm install` again
- Clear npm cache: `npm cache clean --force`
- Try using yarn instead of npm: `yarn install`

#### 4. CORS Errors
**Error**: Cross-origin request blocked

**Solutions**:
- Ensure the backend is running on port 5000
- Check that the frontend proxy is configured correctly in `package.json`
- Verify CORS settings in the backend server configuration

#### 5. JWT Token Issues
**Error**: Authentication errors

**Solutions**:
- Clear browser localStorage and cookies
- Ensure JWT_SECRET is set in the `.env` file
- Try logging out and logging back in

### Environment-Specific Issues

#### Windows
- Use Command Prompt or PowerShell as Administrator if you encounter permission issues
- Ensure Windows Defender or antivirus isn't blocking Node.js or MongoDB

#### macOS
- You might need to install Xcode Command Line Tools: `xcode-select --install`
- Use Homebrew for easier MongoDB installation: `brew install mongodb-community`

#### Linux
- You might need to install build-essential: `sudo apt-get install build-essential`
- Ensure proper permissions for MongoDB data directory

## Development Workflow

### Starting the Application
1. Start MongoDB service
2. Start backend server: `cd backend && npm run dev`
3. Start frontend server: `cd frontend && npm start`

### Making Changes
- Backend changes will automatically restart the server (using nodemon)
- Frontend changes will automatically refresh the browser (using React hot reload)

### Testing the API
You can test the API endpoints using tools like:
- **Postman** - GUI tool for API testing
- **curl** - Command line tool
- **Thunder Client** - VS Code extension

Example API test:
```bash
# Test user registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
```

## Production Deployment

For production deployment, you'll need to:

1. **Build the frontend**:
   ```bash
   cd frontend
   npm run build
   ```

2. **Set production environment variables**:
   ```env
   NODE_ENV=production
   MONGODB_URI=your-production-mongodb-uri
   JWT_SECRET=your-production-jwt-secret
   ```

3. **Use a process manager** like PM2:
   ```bash
   npm install -g pm2
   pm2 start server.js --name "finance-app"
   ```

4. **Set up a reverse proxy** with Nginx or Apache
5. **Use HTTPS** with SSL certificates
6. **Set up monitoring** and logging

## Additional Resources

- [Node.js Documentation](https://nodejs.org/docs/)
- [React Documentation](https://reactjs.org/docs/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Express.js Documentation](https://expressjs.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## Support

If you encounter any issues not covered in this guide:

1. Check the console logs for detailed error messages
2. Ensure all prerequisites are properly installed
3. Verify that all environment variables are correctly set
4. Try restarting both frontend and backend servers
5. Clear browser cache and localStorage

## Next Steps

Once the application is running successfully:

1. **Explore the Features**:
   - Register a new account or use sample credentials
   - Add income and expense records
   - View the dashboard and reports
   - Export data as CSV or PDF

2. **Customize the Application**:
   - Modify the color scheme in Tailwind configuration
   - Add new income/expense categories
   - Implement additional chart types
   - Add new report formats

3. **Enhance Security**:
   - Implement rate limiting
   - Add input sanitization
   - Set up proper logging
   - Configure HTTPS

Enjoy using your Personal Finance Tracking Application!