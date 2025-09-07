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
