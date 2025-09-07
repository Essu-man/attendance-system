export interface Employee {
  id: string;
  name: string;
  email: string;
  employeeId: string;
  department: string;
  position: string;
  phone?: string;
  address?: string;
  hireDate: Date;
  salary?: number;
  managerId?: string;
  avatar?: string;
  fingerprintId?: string;
  createdAt: Date;
  isActive: boolean;
  lastLogin?: Date;
  totalWorkDays: number;
  totalPresentDays: number;
  attendanceRate: number;
  branchId: string;
  role: UserRole;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  personalInfo?: {
    dateOfBirth?: Date;
    gender?: string;
    maritalStatus?: string;
    nationality?: string;
  };
  workInfo?: {
    workEmail?: string;
    workPhone?: string;
    officeLocation?: string;
    deskNumber?: string;
  };
  performanceMetrics?: {
    overallRating: number;
    punctualityScore: number;
    attendanceScore: number;
    lastReviewDate?: Date;
  };
}

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: Date;
  checkInTime?: Date;
  checkOutTime?: Date;
  breakStartTime?: Date;
  breakEndTime?: Date;
  totalWorkHours?: number;
  overtimeHours?: number;
  status: 'present' | 'absent' | 'late' | 'half-day' | 'sick-leave' | 'vacation' | 'work-from-home';
  notes?: string;
  method: 'fingerprint' | 'manual' | 'card' | 'mobile-app';
  location?: {
    latitude: number;
    longitude: number;
    address: string;
  };
  ipAddress?: string;
  deviceInfo?: string;
}

export interface AttendanceStats {
  totalEmployees: number;
  presentToday: number;
  absentToday: number;
  lateToday: number;
  sickLeaveToday: number;
  vacationToday: number;
  workFromHomeToday: number;
  attendanceRate: number;
  averageCheckInTime: string;
  averageCheckOutTime: string;
  totalWorkHours: number;
  averageWorkHours: number;
  overtimeHours: number;
  punctualityRate: number;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  managerId?: string;
  employeeCount: number;
  color: string;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
}

export interface FingerprintData {
  employeeId: string;
  fingerprintTemplate: string;
  registeredAt: Date;
  lastUsed?: Date;
}

export interface WorkSchedule {
  id: string;
  employeeId: string;
  dayOfWeek: number; // 0-6 (Sunday-Saturday)
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  breakDuration: number; // in minutes
  isActive: boolean;
}

export interface AttendanceReport {
  id: string;
  name: string;
  dateRange: {
    start: Date;
    end: Date;
  };
  filters: {
    departments?: string[];
    employees?: string[];
    status?: string[];
    branches?: string[];
  };
  generatedAt: Date;
  data: {
    totalRecords: number;
    presentDays: number;
    absentDays: number;
    lateDays: number;
    averageHours: number;
    overtimeHours: number;
  };
}

// New types for advanced features
export interface UserRole {
  id: string;
  name: string;
  permissions: Permission[];
  level: number; // Higher number = more permissions
}

export interface Permission {
  id: string;
  name: string;
  resource: string; // 'employees', 'attendance', 'reports', etc.
  action: string; // 'create', 'read', 'update', 'delete', 'approve'
}

export interface Branch {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phone: string;
  email: string;
  managerId?: string;
  isActive: boolean;
  createdAt: Date;
  employeeCount: number;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  managerId?: string;
  branchId: string;
  employeeCount: number;
  color: string;
  budget?: number;
  isActive: boolean;
  createdAt: Date;
}

export interface LeaveType {
  id: string;
  name: string;
  description: string;
  maxDaysPerYear: number;
  isPaid: boolean;
  requiresApproval: boolean;
  color: string;
  isActive: boolean;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  leaveTypeId: string;
  startDate: Date;
  endDate: Date;
  totalDays: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  requestedAt: Date;
  reviewedAt?: Date;
  reviewedBy?: string;
  comments?: string;
  attachments?: string[];
  isEmergency: boolean;
}

export interface OvertimeRecord {
  id: string;
  employeeId: string;
  date: Date;
  startTime: Date;
  endTime: Date;
  totalHours: number;
  hourlyRate: number;
  totalAmount: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt: Date;
  approvedAt?: Date;
  approvedBy?: string;
  comments?: string;
}

export interface PerformanceReport {
  id: string;
  employeeId: string;
  period: {
    start: Date;
    end: Date;
  };
  metrics: {
    attendanceRate: number;
    punctualityRate: number;
    totalWorkDays: number;
    totalPresentDays: number;
    totalLateDays: number;
    totalAbsentDays: number;
    averageWorkHours: number;
    totalOvertimeHours: number;
    leaveDays: number;
  };
  rating: number; // 1-5 scale
  comments: string;
  goals: string[];
  achievements: string[];
  areasForImprovement: string[];
  generatedAt: Date;
  generatedBy: string;
}

export interface AttendanceTrend {
  period: string;
  attendanceRate: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  averageHours: number;
  overtimeHours: number;
}

export interface HardwareDevice {
  id: string;
  name: string;
  type: 'fingerprint' | 'card_reader' | 'face_scanner' | 'palm_scanner';
  model: string;
  serialNumber: string;
  location: string;
  branchId: string;
  isActive: boolean;
  lastSync?: Date;
  status: 'online' | 'offline' | 'error';
  ipAddress?: string;
  port?: number;
}

export interface SelfServiceData {
  employee: Employee;
  attendanceHistory: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  overtimeRecords: OvertimeRecord[];
  performanceReports: PerformanceReport[];
  upcomingLeaves: LeaveRequest[];
  recentActivity: ActivityLog[];
}

export interface ActivityLog {
  id: string;
  employeeId: string;
  action: string;
  description: string;
  timestamp: Date;
  ipAddress?: string;
  userAgent?: string;
}
