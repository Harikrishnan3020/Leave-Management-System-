# -*- coding: utf-8 -*-
"""
API Routes - RESTful endpoints for leave management
Implements all required business logic and validation
"""

from flask import Blueprint, request, jsonify
from datetime import datetime
from models import User, LeaveRequest, LeaveBalance
import logging

logger = logging.getLogger(__name__)
api_bp = Blueprint('api', __name__)

# Helper function to calculate days between dates
def calculate_days(start_date, end_date):
    """Calculate number of days between two dates (inclusive)"""
    start = datetime.strptime(start_date, '%Y-%m-%d')
    end = datetime.strptime(end_date, '%Y-%m-%d')
    return (end - start).days + 1

# =========================
# AUTHENTICATION ENDPOINTS
# =========================

@api_bp.route('/login', methods=['POST'])
def login():
    """
    POST /api/login
    Student/Faculty login with roll number
    
    Request Body:
    {
        "roll_no": <string> (required) - The user's unique roll number
    }

    Returns:
        JSON response with user details and status.
    """
    try:
        data = request.get_json()
        
        if 'roll_no' not in data or not data['roll_no']:
            return jsonify({
                'success': False,
                'error': 'Roll number is required'
            }), 400
        
        roll_no = data['roll_no'].strip().lower()
        
        # Get user by roll number
        user = User.get_by_roll_no(roll_no)
        
        if not user:
            return jsonify({
                'success': False,
                'error': 'Invalid roll number. Please check and try again.'
            }), 401
        
        logger.info(f"User {user['name']} ({roll_no}) logged in successfully")
        
        return jsonify({
            'success': True,
            'message': 'Login successful',
            'user': {
                'id': user['id'],
                'name': user['name'],
                'roll_no': user['roll_no'],
                'email': user['email'],
                'department': user['department'],
                'role': user['role']
            }
        }), 200
        
    except Exception as e:
        logger.error(f"Error during login: {e}")
        return jsonify({
            'success': False,
            'error': 'An error occurred during login'
        }), 500


# =========================
# LEAVE APPLICATION ENDPOINTS
# =========================

@api_bp.route('/apply_leave', methods=['POST'])
def apply_leave():
    """
    POST /api/apply_leave
    Apply for a new leave request.
    
    Request Body:
        user_id (int): ID of the user applying (required).
        leave_type (str): Type of leave (annual, sick, personal, unpaid) (required).
        start_date (str): Start date in YYYY-MM-DD format (required).
        end_date (str): End date in YYYY-MM-DD format (required).
        reason (str): Reason for the leave application (required).
    
    Returns:
        JSON with the created request ID and status.
    """
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['user_id', 'leave_type', 'start_date', 'end_date', 'reason']
        for field in required_fields:
            if field not in data or not data[field]:
                return jsonify({
                    'success': False,
                    'error': f'Missing required field: {field}'
                }), 400
        
        user_id = data['user_id']
        leave_type = data['leave_type']
        start_date = data['start_date']
        end_date = data['end_date']
        reason = data['reason']
        
        # Validate leave type
        valid_types = ['annual', 'sick', 'personal', 'unpaid']
        if leave_type not in valid_types:
            return jsonify({
                'success': False,
                'error': f'Invalid leave type. Must be one of: {", ".join(valid_types)}'
            }), 400
        
        # Validate dates
        try:
            start = datetime.strptime(start_date, '%Y-%m-%d')
            end = datetime.strptime(end_date, '%Y-%m-%d')
        except ValueError:
            return jsonify({
                'success': False,
                'error': 'Invalid date format. Use YYYY-MM-DD'
            }), 400
        
        # Validate date logic (start_date <= end_date)
        if start > end:
            return jsonify({
                'success': False,
                'error': 'Start date must be before or equal to end date'
            }), 400
        
        # Validate user exists
        user = User.get_by_id(user_id)
        if not user:
            return jsonify({
                'success': False,
                'error': 'User not found'
            }), 404
        
        # Calculate total days
        total_days = calculate_days(start_date, end_date)
        
        # Check leave balance availability
        if not LeaveBalance.check_availability(user_id, leave_type, total_days):
            return jsonify({
                'success': False,
                'error': f'Insufficient {leave_type} leave balance'
            }), 400
        
        # Create leave request
        request_id = LeaveRequest.create(
            user_id, leave_type, start_date, end_date, total_days, reason
        )
        
        logger.info(f"Leave request {request_id} created successfully")
        
        return jsonify({
            'success': True,
            'message': 'Leave request submitted successfully',
            'request_id': request_id,
            'total_days': total_days
        }), 201
        
    except Exception as e:
        logger.error(f"Error applying leave: {e}")
        return jsonify({
            'success': False,
            'error': 'An error occurred while processing your request'
        }), 500

# =========================
# LEAVE HISTORY ENDPOINTS
# =========================

@api_bp.route('/leave_history/<int:user_id>', methods=['GET'])
def get_leave_history(user_id):
    """
    GET /api/leave_history/<user_id>
    Get leave history for a user.
    
    Args:
        user_id (int): Unique identifier of the user.
        
    Query Parameters:
        limit (int): Number of records to return (optional).
        
    Returns:
        JSON list of leave requests.
    """
    try:
        limit = request.args.get('limit', type=int)
        
        # Validate user exists
        user = User.get_by_id(user_id)
        if not user:
            return jsonify({
                'success': False,
                'error': 'User not found'
            }), 404
        
        # Get leave history
        history = LeaveRequest.get_by_user_id(user_id, limit)
        
        # Format response
        formatted_history = []
        for record in history:
            formatted_history.append({
                'id': record['id'],
                'leave_type': record['leave_type'],
                'start_date': record['start_date'],
                'end_date': record['end_date'],
                'total_days': record['total_days'],
                'reason': record['reason'],
                'status': record['status'],
                'applied_on': record['applied_on'],
                'processed_on': record['processed_on'],
                'remarks': record['remarks']
            })
        
        return jsonify({
            'success': True,
            'data': formatted_history
        }), 200
        
    except Exception as e:
        logger.error(f"Error fetching leave history: {e}")
        return jsonify({
            'success': False,
            'error': 'An error occurred while fetching leave history'
        }), 500

# =========================
# LEAVE BALANCE ENDPOINTS
# =========================

@api_bp.route('/leave_balance/<int:user_id>', methods=['GET'])
def get_leave_balance(user_id):
    """
    GET /api/leave_balance/<user_id>
    Get leave balance for a user.
    
    Args:
        user_id (int): Unique identifier of the user.
        
    Query Parameters:
        year (int): Year to get balance for (optional, defaults to current year).
        
    Returns:
        JSON object with balance details.
    """
    try:
        year = request.args.get('year', type=int)
        
        # Validate user exists
        user = User.get_by_id(user_id)
        if not user:
            return jsonify({
                'success': False,
                'error': 'User not found'
            }), 404
        
        # Get leave balance
        balance = LeaveBalance.get_formatted_balance(user_id, year)
        
        if not balance:
            return jsonify({
                'success': False,
                'error': 'Leave balance not found'
            }), 404
        
        return jsonify({
            'success': True,
            'data': balance
        }), 200
        
    except Exception as e:
        logger.error(f"Error fetching leave balance: {e}")
        return jsonify({
            'success': False,
            'error': 'An error occurred while fetching leave balance'
        }), 500

# =========================
# MANAGER APPROVAL ENDPOINTS
# =========================

@api_bp.route('/pending_leaves', methods=['GET'])
def get_pending_leaves():
    """
    GET /api/pending_leaves
    Get all pending leave requests (for managers)
    """
    try:
        pending = LeaveRequest.get_pending()
        
        # Format response
        formatted_pending = []
        for record in pending:
            formatted_pending.append({
                'id': record['id'],
                'user_id': record['user_id'],
                'user_name': record['user_name'],
                'user_email': record['user_email'],
                'leave_type': record['leave_type'],
                'start_date': record['start_date'],
                'end_date': record['end_date'],
                'total_days': record['total_days'],
                'reason': record['reason'],
                'applied_on': record['applied_on']
            })
        
        return jsonify({
            'success': True,
            'data': formatted_pending
        }), 200
        
    except Exception as e:
        logger.error(f"Error fetching pending leaves: {e}")
        return jsonify({
            'success': False,
            'error': 'An error occurred while fetching pending leaves'
        }), 500

@api_bp.route('/approve_leave', methods=['POST'])
def approve_leave():
    """
    POST /api/approve_leave
    Approve a leave request.
    
    Request Body:
        request_id (int): ID of the leave request (required).
        manager_id (int): ID of the manager approving (required).
        remarks (str): Optional comments (default: "").
        
    Returns:
        JSON success message.
    """
    try:
        data = request.get_json()
        
        # Validate required fields
        if 'request_id' not in data or 'manager_id' not in data:
            return jsonify({
                'success': False,
                'error': 'Missing required fields: request_id, manager_id'
            }), 400
        
        request_id = data['request_id']
        manager_id = data['manager_id']
        remarks = data.get('remarks', '')
        
        # Validate manager exists and has manager role
        manager = User.get_by_id(manager_id)
        if not manager:
            return jsonify({
                'success': False,
                'error': 'Manager not found'
            }), 404
        
        if manager['role'] != 'manager':
            return jsonify({
                'success': False,
                'error': 'Only managers can approve leave requests'
            }), 403
        
        # Approve leave request
        LeaveRequest.approve(request_id, manager_id, remarks)
        
        logger.info(f"Leave request {request_id} approved by manager {manager_id}")
        
        return jsonify({
            'success': True,
            'message': 'Leave request approved successfully'
        }), 200
        
    except ValueError as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 400
    except Exception as e:
        logger.error(f"Error approving leave: {e}")
        return jsonify({
            'success': False,
            'error': 'An error occurred while approving leave request'
        }), 500

@api_bp.route('/reject_leave', methods=['POST'])
def reject_leave():
    """
    POST /api/reject_leave
    Reject a leave request.
    
    Request Body:
        request_id (int): ID of the leave request (required).
        manager_id (int): ID of the manager rejecting (required).
        remarks (str): Reason for rejection (optional).
        
    Returns:
        JSON success message.
    """
    try:
        data = request.get_json()
        
        # Validate required fields
        if 'request_id' not in data or 'manager_id' not in data:
            return jsonify({
                'success': False,
                'error': 'Missing required fields: request_id, manager_id'
            }), 400
        
        request_id = data['request_id']
        manager_id = data['manager_id']
        remarks = data.get('remarks', '')
        
        # Validate manager exists and has manager role
        manager = User.get_by_id(manager_id)
        if not manager:
            return jsonify({
                'success': False,
                'error': 'Manager not found'
            }), 404
        
        if manager['role'] != 'manager':
            return jsonify({
                'success': False,
                'error': 'Only managers can reject leave requests'
            }), 403
        
        # Reject leave request
        LeaveRequest.reject(request_id, manager_id, remarks)
        
        logger.info(f"Leave request {request_id} rejected by manager {manager_id}")
        
        return jsonify({
            'success': True,
            'message': 'Leave request rejected successfully'
        }), 200
        
    except ValueError as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 400
    except Exception as e:
        logger.error(f"Error rejecting leave: {e}")
        return jsonify({
            'success': False,
            'error': 'An error occurred while rejecting leave request'
        }), 500

# =========================
# UTILITY ENDPOINTS
# =========================

@api_bp.route('/users', methods=['GET'])
def get_users():
    """
    GET /api/users
    Get all users.
    
    Returns:
        JSON list of all user records.
    """
    try:
        users = User.get_all()
        return jsonify({
            'success': True,
            'data': users
        }), 200
    except Exception as e:
        logger.error(f"Error fetching users: {e}")
        return jsonify({
            'success': False,
            'error': 'An error occurred while fetching users'
        }), 500

@api_bp.route('/user/<int:user_id>', methods=['GET'])
def get_user(user_id):
    """GET /api/user/<user_id> - Get user by ID"""
    try:
        user = User.get_by_id(user_id)
        if not user:
            return jsonify({
                'success': False,
                'error': 'User not found'
            }), 404
        
        return jsonify({
            'success': True,
            'data': user
        }), 200
    except Exception as e:
        logger.error(f"Error fetching user: {e}")
        return jsonify({
            'success': False,
            'error': 'An error occurred while fetching user'
        }), 500
