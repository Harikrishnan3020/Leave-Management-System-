# Leave Management System Backend

Production-ready Flask backend for the Leave Management System.

## Features

- ✅ RESTful API with Flask
- ✅ SQLite database with proper schema
- ✅ Role-based access (Employee/Manager)
- ✅ Complete leave management workflow
- ✅ Automatic leave balance calculation
- ✅ Input validation and error handling
- ✅ CORS support for frontend integration
- ✅ Logging and monitoring

## Project Structure

```
backend/
├── app.py              # Main Flask application
├── database.py         # Database setup and initialization
├── models.py           # Data models and business logic
├── routes.py           # API endpoints
├── requirements.txt    # Python dependencies
└── database.db         # SQLite database (auto-created)
```

## API Endpoints

### Leave Application
- `POST /api/apply_leave` - Submit a new leave request
- `GET /api/leave_history/<user_id>` - Get user's leave history
- `GET /api/leave_balance/<user_id>` - Get user's leave balance

### Manager Approval
- `GET /api/pending_leaves` - Get all pending leave requests
- `POST /api/approve_leave` - Approve a leave request
- `POST /api/reject_leave` - Reject a leave request

### Utility
- `GET /api/users` - Get all users
- `GET /api/user/<user_id>` - Get user by ID
- `GET /health` - Health check endpoint

## Setup Instructions

### 1. Install Python Dependencies

**Windows:**
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

**Linux/Mac:**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 2. Initialize Database

The database will be automatically created and seeded with sample data when you first run the application.

To manually initialize:
```bash
python database.py
```

### 3. Run the Server

```bash
python app.py
```

The backend will start on `http://localhost:5000`

## Database Schema

### Users Table
```sql
- id (INTEGER, PRIMARY KEY)
- name (TEXT)
- email (TEXT, UNIQUE)
- role (TEXT: 'employee' or 'manager')
- created_at (TIMESTAMP)
```

### Leave Requests Table
```sql
- id (INTEGER, PRIMARY KEY)
- user_id (INTEGER, FK)
- leave_type (TEXT: 'annual', 'sick', 'personal', 'unpaid')
- start_date (DATE)
- end_date (DATE)
- total_days (INTEGER)
- reason (TEXT)
- status (TEXT: 'pending', 'approved', 'rejected')
- applied_on (TIMESTAMP)
- processed_on (TIMESTAMP)
- processed_by (INTEGER, FK)
- remarks (TEXT)
```

### Leave Balances Table
```sql
- id (INTEGER, PRIMARY KEY)
- user_id (INTEGER, FK)
- year (INTEGER)
- annual_total/used (INTEGER)
- sick_total/used (INTEGER)
- personal_total/used (INTEGER)
- unpaid_total/used (INTEGER)
```

## Sample Data

The system comes pre-loaded with:
- 4 sample users (3 employees, 1 manager)
- Pre-configured leave balances
- Sample leave requests for testing

**Test Users:**
- John Doe (ID: 1) - Employee
- Jane Smith (ID: 2) - Employee
- Mike Wilson (ID: 3) - Manager
- Sarah Johnson (ID: 4) - Employee

## Business Logic

### Leave Application
1. Validates all input fields
2. Checks date validity (start_date ≤ end_date)
3. Calculates total leave days automatically
4. Verifies leave balance availability
5. Creates request with 'pending' status

### Leave Approval
1. Only managers can approve/reject
2. Updates request status
3. Deducts leave days from balance (on approval)
4. Records processing timestamp and manager ID

### Leave Rejection
1. Only managers can reject
2. Updates request status to 'rejected'
3. Does NOT deduct leave balance
4. Records processing details

## Error Handling

All endpoints return consistent JSON responses:

**Success:**
```json
{
  "success": true,
  "data": {...}
}
```

**Error:**
```json
{
  "success": false,
  "error": "Error message"
}
```

## Security Features

- ✅ SQL injection prevention (parameterized queries)
- ✅ Input validation on all endpoints
- ✅ Role-based access control
- ✅ CORS configuration for frontend
- ✅ Error logging and monitoring

## Development

### Enable Debug Mode
Debug mode is enabled by default in `app.py`. For production, set:
```python
app.run(debug=False)
```

### View Logs
Logs are written to both console and `leave_management.log` file.

### Reset Database
To reset the database with fresh data:
```python
from database import reset_database
reset_database()
```

## Testing API Endpoints

### Using curl

**Apply Leave:**
```bash
curl -X POST http://localhost:5000/api/apply_leave \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": 1,
    "leave_type": "annual",
    "start_date": "2026-03-01",
    "end_date": "2026-03-05",
    "reason": "Vacation"
  }'
```

**Get Leave Balance:**
```bash
curl http://localhost:5000/api/leave_balance/1
```

**Get Pending Leaves:**
```bash
curl http://localhost:5000/api/pending_leaves
```

**Approve Leave:**
```bash
curl -X POST http://localhost:5000/api/approve_leave \
  -H "Content-Type: application/json" \
  -d '{
    "request_id": 1,
    "manager_id": 3,
    "remarks": "Approved"
  }'
```

## Frontend Integration

The backend is configured to accept requests from:
- `http://localhost:5173` (Vite dev server)
- `http://127.0.0.1:5173`

CORS is enabled for all `/api/*` endpoints.

## Production Deployment

For production deployment:

1. Change `SECRET_KEY` in `app.py`
2. Disable debug mode
3. Use a production WSGI server (e.g., Gunicorn)
4. Configure proper CORS origins
5. Set up proper database backups
6. Enable HTTPS
7. Implement authentication/authorization

```bash
# Example with Gunicorn
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## Troubleshooting

**Database locked error:**
- Ensure only one process is accessing the database
- Check file permissions

**CORS errors:**
- Verify frontend URL in CORS configuration
- Check browser console for specific errors

**Import errors:**
- Ensure virtual environment is activated
- Reinstall requirements: `pip install -r requirements.txt`

## License

This is a demonstration project for educational purposes.
