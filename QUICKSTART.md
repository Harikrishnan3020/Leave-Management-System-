# 🚀 Quick Start Guide - Leave Management System

## ✅ Setup Complete!

All dependencies have been installed and the database has been initialized with sample data.

## 🎯 Starting the Application

### Method 1: Using PowerShell Script (Recommended)

Open PowerShell in the project root and run:

```powershell
.\setup-and-run.ps1
```

This will automatically start both backend and frontend servers in separate windows.

### Method 2: Manual Start

#### Start Backend Server (Terminal 1)

```powershell
cd backend
.\venv\Scripts\activate
python app.py
```

Backend will run on **http://localhost:5000**

#### Start Frontend Server (Terminal 2)

```powershell
# In project root (leave-manager directory)
npm run dev
```

Frontend will run on **http://localhost:5173**

## 🌐 Access the Application

Once both servers are running:

1. **Open browser** to: http://localhost:5173
2. **Backend API**: http://localhost:5000/api
3. **Health Check**: http://localhost:5000/health

## 👥 Test the System

### Test User Credentials

The system comes with 4 pre-configured users:

| User | ID | Role | Email |
|------|-----|------|-------|
| **John Doe** | 1 | Employee | john.doe@company.com |
| Jane Smith | 2 | Employee | jane.smith@company.com |
| **Mike Wilson** | 3 | Manager | mike.wilson@company.com |
| Sarah Johnson | 4 | Employee | sarah.johnson@company.com |

**Default User**: John Doe (ID: 1) - configured in `.env` file

### Testing Workflow

#### 1️⃣ Apply for Leave (as Employee)

1. Go to **Apply Leave** page
2. Select leave type (e.g., Annual Leave)
3. Choose dates (e.g., 5 days)
4. Enter reason
5. Click **Submit Request**

#### 2️⃣ View Leave History

1. Go to **Leave History** page
2. See your submitted request with status "Pending"
3. Filter by status or leave type

#### 3️⃣ Check Leave Balance

1. Go to **Leave Balance** page
2. View remaining days for each leave type

#### 4️⃣ Approve Leaves (as Manager)

To test manager functionality:

1. Edit `.env` file and change:
   ```
   VITE_USER_ID=3
   ```
2. Refresh the browser
3. Go to **Approvals** page
4. See pending requests
5. Click **Approve** or **Reject**
6. Add optional remarks

#### 5️⃣ Verify Balance Updated

1. Change `.env` back to:
   ```
   VITE_USER_ID=1
   ```
2. Refresh browser
3. Go to **Leave Balance**
4. Verify the approved leave days are deducted

## 📊 Sample Data

The database is pre-populated with:

- **4 users** (3 employees, 1 manager)
- **Leave balances** for 2026:
  - Annual Leave: 20 days (8 used)
  - Sick Leave: 10 days (3 used)
  - Personal Leave: 5 days (2 used)
  - Unpaid Leave: 30 days (0 used)
- **Sample leave requests** in various states

## 🔧 Configuration

### Change Current User

Edit `.env` file in project root:

```env
VITE_USER_ID=1    # Change this to switch users (1-4)
VITE_MANAGER_ID=3 # Manager for approvals
```

**Restart the frontend** after changing user ID.

## 🧪 Testing API Directly

### Using curl

```bash
# Check backend health
curl http://localhost:5000/health

# Get leave balance for user 1
curl http://localhost:5000/api/leave_balance/1

# Get leave history
curl http://localhost:5000/api/leave_history/1

# Apply for leave
curl -X POST http://localhost:5000/api/apply_leave ^
  -H "Content-Type: application/json" ^
  -d "{\"user_id\":1,\"leave_type\":\"annual\",\"start_date\":\"2026-03-01\",\"end_date\":\"2026-03-05\",\"reason\":\"Vacation\"}"
```

### Using Browser

Open these URLs directly:
- http://localhost:5000/health
- http://localhost:5000/api/leave_balance/1
- http://localhost:5000/api/leave_history/1
- http://localhost:5000/api/pending_leaves

## 📱 Page Overview

| Page | URL | Description |
|------|-----|-------------|
| **Dashboard** | `/` | Overview with stats and recent requests |
| **Apply Leave** | `/apply` | Submit new leave request ✅ |
| **Leave History** | `/history` | View all leave requests ✅ |
| **Leave Balance** | `/balance` | Check remaining leave days |
| **Approvals** | `/approvals` | Manager: Approve/reject requests |

✅ = Fully integrated with backend

## 🐛 Troubleshooting

### Backend not starting?

```powershell
cd backend
.\venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### Frontend not starting?

```powershell
npm install
npm run dev
```

### Port already in use?

Kill processes on ports 5000 or 5173:

```powershell
# Find and kill process on port 5000
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process -Force

# Find and kill process on port 5173
Get-Process -Id (Get-NetTCPConnection -LocalPort 5173).OwningProcess | Stop-Process -Force
```

### Database issues?

Delete and recreate:

```powershell
cd backend
.\venv\Scripts\activate
Remove-Item database.db
python database.py
```

### Cannot connect to backend?

1. Ensure backend is running (check Terminal 1)
2. Check `.env` file has correct API URL
3. Verify CORS settings in `backend/app.py`

## 📝 Next Steps

### Complete Frontend Integration

The following pages still need backend integration:

1. **LeaveBalance.tsx** - Connect to GET /api/leave_balance/:id
2. **Approvals.tsx** - Connect to:
   - GET /api/pending_leaves
   - POST /api/approve_leave
   - POST /api/reject_leave
3. **Dashboard.tsx** - Aggregate data from multiple endpoints

See `IMPLEMENTATION_SUMMARY.md` for integration code examples.

## 📚 Documentation

- **README.md** - Complete project documentation
- **backend/README.md** - Backend API documentation
- **IMPLEMENTATION_SUMMARY.md** - Technical implementation details

## 🎉 You're Ready!

Your Leave Management System is set up and ready to use!

**What to try first:**
1. Start both servers
2. Open http://localhost:5173
3. Go to "Apply Leave"
4. Submit a test leave request
5. Check "Leave History" to see it

---

**Need help?** Check the troubleshooting section or review the documentation files.

**Want to customize?** Edit the source files - both frontend and backend support hot reloading!
