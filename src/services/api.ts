/**
 * API Service for Leave Management System
 * Handles all backend communication
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Helper function for API calls
async function apiCall(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, defaultOptions);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'An error occurred');
    }

    return data;
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
}

// =========================
// LEAVE APPLICATION APIs
// =========================

export interface ApplyLeaveRequest {
  user_id: number;
  leave_type: 'annual' | 'sick' | 'personal' | 'unpaid';
  start_date: string; // YYYY-MM-DD format
  end_date: string;   // YYYY-MM-DD format
  reason: string;
}

export interface LeaveRequest {
  id: number;
  leave_type: string;
  start_date: string;
  end_date: string;
  total_days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  applied_on: string;
  processed_on?: string;
  remarks?: string;
}

export interface LeaveBalance {
  annual: { total: number; used: number; remaining: number };
  sick: { total: number; used: number; remaining: number };
  personal: { total: number; used: number; remaining: number };
  unpaid: { total: number; used: number; remaining: number };
}

/**
 * Submit a new leave request
 */
export async function applyLeave(data: ApplyLeaveRequest) {
  return apiCall('/apply_leave', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * Get leave history for a user
 */
export async function getLeaveHistory(userId: number, limit?: number) {
  const params = limit ? `?limit=${limit}` : '';
  return apiCall(`/leave_history/${userId}${params}`);
}

/**
 * Get leave balance for a user
 */
export async function getLeaveBalance(userId: number, year?: number) {
  const params = year ? `?year=${year}` : '';
  return apiCall(`/leave_balance/${userId}${params}`);
}

// =========================
// MANAGER APPROVAL APIs
// =========================

export interface PendingLeave extends LeaveRequest {
  user_id: number;
  user_name: string;
  user_email: string;
}

export interface ApproveRejectRequest {
  request_id: number;
  manager_id: number;
  remarks?: string;
}

/**
 * Get all pending leave requests
 */
export async function getPendingLeaves() {
  return apiCall('/pending_leaves');
}

/**
 * Approve a leave request
 */
export async function approveLeave(data: ApproveRejectRequest) {
  return apiCall('/approve_leave', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

/**
 * Reject a leave request
 */
export async function rejectLeave(data: ApproveRejectRequest) {
  return apiCall('/reject_leave', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// =========================
// USER APIs
// =========================

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'employee' | 'manager';
  created_at: string;
}

/**
 * Get all users
 */
export async function getUsers() {
  return apiCall('/users');
}

/**
 * Get user by ID
 */
export async function getUserById(userId: number) {
  return apiCall(`/user/${userId}`);
}

// =========================
// HEALTH CHECK
// =========================

/**
 * Check backend health
 */
export async function checkHealth() {
  const url = API_BASE_URL.replace('/api', '/health');
  const response = await fetch(url);
  return response.json();
}
