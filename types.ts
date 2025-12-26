export type Role = 'manager' | 'employee';
export type LeaveType = 'annual' | 'sick' | 'personal';
export type LeaveStatus = 'pending' | 'approved' | 'rejected';

export interface Employee {
  id: string;
  name: string;
  team_id: string;
  role: Role;
  annual_leave_total: number;
  annual_leave_used: number;
  sick_leave_total: number;
  sick_leave_used: number;
  personal_leave_total: number;
  personal_leave_used: number;
  color_hue: number;
}

export interface Team {
  id: string;
  name: string;
  manager_id: string;
  description: string;
}

export interface LeaveRequest {
  id: string;
  employee_id: string;
  type: LeaveType;
  status: LeaveStatus;
  start_datetime: string;
  end_datetime: string;
  duration_minutes: number;
  created_date: string;
  reason?: string;
}

export interface User {
  name: string;
  email: string;
}