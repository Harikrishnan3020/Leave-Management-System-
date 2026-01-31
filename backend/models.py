# -*- coding: utf-8 -*-
"""
Database models - Data access layer
Provides clean interface for database operations
"""

import logging
from datetime import datetime
from database import get_db_connection

logger = logging.getLogger(__name__)

class User:
    """
    User model.
    Represents students, faculty, and admin users.
    Provides methods to retrieve user data from the database.
    """
    
    @staticmethod
    def get_by_id(user_id):
        """Get user by ID"""
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('SELECT * FROM users WHERE id = ?', (user_id,))
            row = cursor.fetchone()
            return dict(row) if row else None
    
    @staticmethod
    def get_by_email(email):
        """Get user by email"""
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
            row = cursor.fetchone()
            return dict(row) if row else None
    
    @staticmethod
    def get_by_roll_no(roll_no):
        """Get user by roll number"""
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('SELECT * FROM users WHERE LOWER(roll_no) = LOWER(?)', (roll_no,))
            row = cursor.fetchone()
            return dict(row) if row else None
    
    @staticmethod
    def get_all():
        """Get all users"""
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('SELECT * FROM users ORDER BY name')
            return [dict(row) for row in cursor.fetchall()]


class LeaveRequest:
    """
    Leave request model.
    Handles creation, retrieval, and status updates for leave applications.
    """
    
    @staticmethod
    def create(user_id, leave_type, start_date, end_date, total_days, reason):
        """Create a new leave request"""
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                INSERT INTO leave_requests 
                (user_id, leave_type, start_date, end_date, total_days, reason, status)
                VALUES (?, ?, ?, ?, ?, ?, 'pending')
            ''', (user_id, leave_type, start_date, end_date, total_days, reason))
            
            request_id = cursor.lastrowid
            logger.info(f"Leave request {request_id} created for user {user_id}")
            return request_id
    
    @staticmethod
    def get_by_id(request_id):
        """Get leave request by ID"""
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                SELECT lr.*, u.name as user_name, u.email as user_email
                FROM leave_requests lr
                JOIN users u ON lr.user_id = u.id
                WHERE lr.id = ?
            ''', (request_id,))
            row = cursor.fetchone()
            return dict(row) if row else None
    
    @staticmethod
    def get_by_user_id(user_id, limit=None):
        """Get all leave requests for a user"""
        with get_db_connection() as conn:
            cursor = conn.cursor()
            query = '''
                SELECT lr.*, u.name as user_name
                FROM leave_requests lr
                JOIN users u ON lr.user_id = u.id
                WHERE lr.user_id = ?
                ORDER BY lr.applied_on DESC
            '''
            if limit:
                query += f' LIMIT {limit}'
            
            cursor.execute(query, (user_id,))
            return [dict(row) for row in cursor.fetchall()]
    
    @staticmethod
    def get_pending():
        """Get all pending leave requests"""
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                SELECT lr.*, u.name as user_name, u.email as user_email
                FROM leave_requests lr
                JOIN users u ON lr.user_id = u.id
                WHERE lr.status = 'pending'
                ORDER BY lr.applied_on ASC
            ''')
            return [dict(row) for row in cursor.fetchall()]
    
    @staticmethod
    def approve(request_id, manager_id, remarks=None):
        """Approve a leave request"""
        with get_db_connection() as conn:
            cursor = conn.cursor()
            
            # Get leave request details
            cursor.execute('SELECT * FROM leave_requests WHERE id = ?', (request_id,))
            request = cursor.fetchone()
            
            if not request:
                raise ValueError("Leave request not found")
            
            if request['status'] != 'pending':
                raise ValueError("Leave request is not pending")
            
            # Update request status
            cursor.execute('''
                UPDATE leave_requests 
                SET status = 'approved', 
                    processed_on = CURRENT_TIMESTAMP,
                    processed_by = ?,
                    remarks = ?
                WHERE id = ?
            ''', (manager_id, remarks, request_id))
            
            # Update leave balance
            LeaveBalance.deduct_leave(
                request['user_id'],
                request['leave_type'],
                request['total_days'],
                datetime.now().year
            )
            
            logger.info(f"Leave request {request_id} approved by manager {manager_id}")
            return True
    
    @staticmethod
    def reject(request_id, manager_id, remarks=None):
        """Reject a leave request"""
        with get_db_connection() as conn:
            cursor = conn.cursor()
            
            # Get leave request details
            cursor.execute('SELECT status FROM leave_requests WHERE id = ?', (request_id,))
            request = cursor.fetchone()
            
            if not request:
                raise ValueError("Leave request not found")
            
            if request['status'] != 'pending':
                raise ValueError("Leave request is not pending")
            
            # Update request status
            cursor.execute('''
                UPDATE leave_requests 
                SET status = 'rejected', 
                    processed_on = CURRENT_TIMESTAMP,
                    processed_by = ?,
                    remarks = ?
                WHERE id = ?
            ''', (manager_id, remarks, request_id))
            
            logger.info(f"Leave request {request_id} rejected by manager {manager_id}")
            return True

class LeaveBalance:
    """
    Leave balance model.
    Manages annual, sick, personal, and unpaid leave quotas.
    """
    
    @staticmethod
    def get_by_user_id(user_id, year=None):
        """Get leave balance for a user"""
        if year is None:
            year = datetime.now().year
        
        with get_db_connection() as conn:
            cursor = conn.cursor()
            cursor.execute('''
                SELECT * FROM leave_balances 
                WHERE user_id = ? AND year = ?
            ''', (user_id, year))
            row = cursor.fetchone()
            
            if not row:
                # Create balance for the year if it doesn't exist
                cursor.execute('''
                    INSERT INTO leave_balances (user_id, year)
                    VALUES (?, ?)
                ''', (user_id, year))
                cursor.execute('''
                    SELECT * FROM leave_balances 
                    WHERE user_id = ? AND year = ?
                ''', (user_id, year))
                row = cursor.fetchone()
            
            return dict(row) if row else None
    
    @staticmethod
    def get_formatted_balance(user_id, year=None):
        """Get formatted leave balance for frontend"""
        balance = LeaveBalance.get_by_user_id(user_id, year)
        if not balance:
            return None
        
        return {
            'annual': {
                'total': balance['annual_total'],
                'used': balance['annual_used'],
                'remaining': balance['annual_total'] - balance['annual_used']
            },
            'sick': {
                'total': balance['sick_total'],
                'used': balance['sick_used'],
                'remaining': balance['sick_total'] - balance['sick_used']
            },
            'personal': {
                'total': balance['personal_total'],
                'used': balance['personal_used'],
                'remaining': balance['personal_total'] - balance['personal_used']
            },
            'unpaid': {
                'total': balance['unpaid_total'],
                'used': balance['unpaid_used'],
                'remaining': balance['unpaid_total'] - balance['unpaid_used']
            }
        }
    
    @staticmethod
    def deduct_leave(user_id, leave_type, days, year=None):
        """Deduct leave days from balance"""
        if year is None:
            year = datetime.now().year
        
        with get_db_connection() as conn:
            cursor = conn.cursor()
            
            # Map leave type to column
            type_map = {
                'annual': 'annual_used',
                'sick': 'sick_used',
                'personal': 'personal_used',
                'unpaid': 'unpaid_used'
            }
            
            column = type_map.get(leave_type)
            if not column:
                raise ValueError(f"Invalid leave type: {leave_type}")
            
            # Update balance
            cursor.execute(f'''
                UPDATE leave_balances 
                SET {column} = {column} + ?
                WHERE user_id = ? AND year = ?
            ''', (days, user_id, year))
            
            logger.info(f"Deducted {days} days of {leave_type} leave for user {user_id}")
            return True
    
    @staticmethod
    def check_availability(user_id, leave_type, days, year=None):
        """
        Check if user has enough leave balance.
        
        Args:
            user_id: User identifier.
            leave_type: Type of leave.
            days: Number of days requested.
            year: Optional year (defaults to current).
            
        Returns:
            bool: True if sufficient balance exists.
        """
        balance = LeaveBalance.get_by_user_id(user_id, year)
        if not balance:
            return False
        
        type_map = {
            'annual': ('annual_total', 'annual_used'),
            'sick': ('sick_total', 'sick_used'),
            'personal': ('personal_total', 'personal_used'),
            'unpaid': ('unpaid_total', 'unpaid_used')
        }
        
        if leave_type not in type_map:
            return False
        
        total_col, used_col = type_map[leave_type]
        remaining = balance[total_col] - balance[used_col]
        
        return remaining >= days

if __name__ == '__main__':
    # For testing purposes
    logging.basicConfig(level=logging.INFO)
    print("Testing models...")
    balance = LeaveBalance.get_formatted_balance(1)
    print(f"Balance: {balance}")
