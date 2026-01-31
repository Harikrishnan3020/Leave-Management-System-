# Leave Management System

A production-ready **Leave Management Mini System** built with **Flask (Python)** backend and **React (TypeScript)** frontend. This system enables employees to apply for leaves, managers to approve/reject requests, and automatic leave balance tracking.

## 🚀 Features

### Employee Features
- ✅ **Apply Leave** - Submit leave requests with date range and reason
- ✅ **Leave History** - View all past and pending leave requests with filters
- ✅ **Leave Balance** - Track remaining leave balance by type
- ✅ **Real-time Validation** - Prevents over-booking and invalid date ranges

### Manager Features
- ✅ **Approval Dashboard** - View all pending leave requests
- ✅ **Approve/Reject** - Process leave requests with optional remarks
- ✅ **User Overview** - See all employee leave requests

### System Features
- ✅ **Automatic Balance Deduction** - Leave balances update on approval
- ✅ **Role-based Access** - Employee vs Manager permissions
- ✅ **RESTful API** - Clean backend API architecture
- ✅ **Modern UI** - Beautiful, responsive interface with Tailwind CSS
- ✅ **Error Handling** - Comprehensive validation and error messages
- ✅ **SQLite Database** - Lightweight, zero-configuration database

## 📁 Project Structure

```
leave-manager/
├── backend/                    # Flask Backend
│   ├── app.py                 # Main Flask application
│   ├── database.py            # Database setup & initialization
│   ├── models.py              # Data models
│   ├── routes.py              # API endpoints
│   ├── requirements.txt       # Python dependencies
│   └── README.md              # Backend documentation
│
├── src/                       # React Frontend
│   ├── pages/                # Application pages
│   │   ├── Dashboard.tsx
│   │   ├── ApplyLeave.tsx
│   │   ├── LeaveHistory.tsx
│   │   ├── LeaveBalance.tsx
│   │   └── Approvals.tsx
│   ├── services/            # API service layer
│   │   └── api.ts
│   └── components/          # Reusable UI components
│
├── .env                      # Environment configuration
├── package.json             # Frontend dependencies
└── README.md               # This file
```

## 🛠️ Technology Stack

### Backend
- **Python 3.8+**
- **Flask** - Web framework
- **SQLite** - Database
- **Flask-CORS** - Cross-origin resource sharing

### Frontend
- **React 18** with TypeScript
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Shadcn/ui** - UI components
- **date-fns** - Date manipulation

## 📋 Prerequisites

- **Python 3.8 or higher**
- **Node.js 16 or higher**
- **npm** or **yarn**

## 🚀 Quick Start

### Option 1: Automated Setup (Windows)

Run the setup script that handles everything automatically:

```powershell
# Run from project root (leave-manager directory)
.\setup-and-run.ps1
```

> **Note:** If you encounter execution policy errors, run:  
> `powershell -ExecutionPolicy Bypass -File .\setup-and-run.ps1`

### Option 2: Manual Setup

#### Step 1: Backend Setup

```powershell
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Initialize database (auto-creates with sample data)
python database.py

# Start Flask server
python app.py
```

Backend will run on `http://localhost:5000`

#### Step 2: Frontend Setup

Open a **new terminal** window:

```powershell
# Navigate to project root (leave-manager)
cd d:\leave management system\leave-manager

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will run on `http://localhost:5173`

## 🌐 Accessing the Application

1. **Frontend UI**: Open browser to `http://localhost:5173`
2. **Backend API**: `http://localhost:5000/api`
3. **Health Check**: `http://localhost:5000/health`

## 👥 Test Users

The system comes with pre-configured test users:

| Name | ID | Role | Email |
|------|-----|------|-------|
| John Doe | 1 | Employee | john.doe@company.com |
| Jane Smith | 2 | Employee | jane.smith@company.com |
| Mike Wilson | 3 | Manager | mike.wilson@company.com |
| Sarah Johnson | 4 | Employee | sarah.johnson@company.com |

**Default User**: John Doe (ID: 1) - configured in `.env`  
**Default Manager**: Mike Wilson (ID: 3) - for approvals

## 📡 API Endpoints

### Leave Management
```http
POST   /api/apply_leave          # Submit leave request
GET    /api/leave_history/:id    # Get user's leave history
GET    /api/leave_balance/:id    # Get user's leave balance
```

### Manager Operations
```http
GET    /api/pending_leaves       # Get pending requests
POST   /api/approve_leave        # Approve a request
POST   /api/reject_leave         # Reject a request
```

### Utility
```http
GET    /api/users                # Get all users
GET    /api/user/:id             # Get user by ID
GET    /health                   # Health check
```

## 🎯 Usage Workflow

### Employee: Applying for Leave

1. Navigate to **Apply Leave** page
2. Select leave type (Annual, Sick, Personal, Unpaid)
3. Choose start and end dates
4. Enter reason for leave
5. Submit request
6. View status in **Leave History**

### Manager: Approving Leaves

1. Navigate to **Approvals** page
2. View all pending requests
3. Review employee details and leave duration
4. Click **Approve** or **Reject**
5. Optionally add remarks
6. System automatically updates leave balances

## ⚙️ Configuration

### Environment Variables

Edit `.env` file in the project root:

```env
# Backend API URL
VITE_API_URL=http://localhost:5000/api

# Current User ID (change to test different users)
VITE_USER_ID=1

# Manager ID (for approvals)
VITE_MANAGER_ID=3
```

### Leave Balance Configuration

Default annual leave balances (configured in `backend/database.py`):
- **Annual Leave**: 20 days
- **Sick Leave**: 10 days
- **Personal Leave**: 5 days
- **Unpaid Leave**: 30 days

## 🧪 Testing

### Test Leave Application Flow

1. Set `VITE_USER_ID=1` in `.env` (Employee)
2. Apply for leave at `/apply`
3. Set `VITE_USER_ID=3` in `.env` (Manager)
4. Approve leave at `/approvals`
5. Set `VITE_USER_ID=1` back
6. Check updated balance at `/balance`

### Test API with curl

```bash
# Apply leave
curl -X POST http://localhost:5000/api/apply_leave \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "leave_type": "annual",
    "start_date": "2026-03-01",
    "end_date": "2026-03-05",
    "reason": "Vacation"
  }'

# Get leave balance
curl http://localhost:5000/api/leave_balance/1

# Get pending leaves
curl http://localhost:5000/api/pending_leaves
```

## 🐛 Troubleshooting

### Backend won't start
- Ensure Python 3.8+ is installed: `python --version`
- Activate virtual environment: `.\venv\Scripts\activate`
- Reinstall dependencies: `pip install -r requirements.txt`

### Frontend won't start
- Ensure Node.js is installed: `node --version`
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check if port 5173 is available

### CORS errors
- Ensure backend is running on port 5000
- Check `VITE_API_URL` in `.env`
- Verify CORS configuration in `backend/app.py`

### Database errors
- Delete `backend/database.db` and restart backend (auto-recreates)
- Run `python backend/database.py` manually

### Connection refused
- Ensure both frontend and backend are running
- Check firewall settings
- Verify ports 5000 and 5173 are not blocked

## 📊 Database Schema

### Users
- id, name, email, role, created_at

### Leave Requests
- id, user_id, leave_type, start_date, end_date, total_days
- reason, status, applied_on, processed_on, processed_by, remarks

### Leave Balances
- id, user_id, year
- annual_total, annual_used, sick_total, sick_used
- personal_total, personal_used, unpaid_total, unpaid_used

## 🔒 Security Notes

- ⚠️ Current implementation uses environment variables for user IDs (demo purposes)
- For production, implement proper authentication (JWT, OAuth, Sessions)
- Add HTTPS for secure communication
- Implement password hashing and user login system
- Add CSRF protection
- Validate and sanitize all inputs

## 🚀 Production Deployment

1. Update `SECRET_KEY` in `backend/app.py`
2. Disable debug mode in Flask
3. Use production database (PostgreSQL/MySQL)
4. Deploy backend with Gunicorn/uWSGI
5. Build frontend: `npm run build`
6. Serve with Nginx/Apache
7. Enable HTTPS
8. Implement authentication
9. Set up monitoring and logging

## 📝 License

This is a demonstration project for educational purposes.

## 👨‍💻 Development

### Backend Development
```bash
cd backend
python app.py  # Auto-reload enabled in debug mode
```

### Frontend Development
```bash
npm run dev  # Hot module replacement enabled
```

### Database Reset
```python
from database import reset_database
reset_database()  # Drops and recreates all tables
```

## 🎨 UI Components

The frontend uses:
- **Shadcn/ui** for component library
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **date-fns** for date formatting

## 📞 Support

For issues or questions:
1. Check the troubleshooting section
2. Review backend logs in `backend/leave_management.log`
3. Check browser console for frontend errors

---

**Built with ❤️ using Flask and React**
