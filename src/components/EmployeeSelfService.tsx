'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  User, 
  Calendar, 
  Clock, 
  FileText, 
  Settings, 
  Bell,
  Download,
  Eye,
  Edit,
  Camera,
  Save,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Employee, AttendanceRecord, LeaveRequest, SelfServiceData } from '@/types';
import toast from 'react-hot-toast';

interface EmployeeSelfServiceProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  leaveRequests: any[];
  onUpdateEmployee: (employee: Employee) => void;
  onAddAttendanceRecord: (record: AttendanceRecord) => void;
  onAddLeaveRequest: (request: any) => void;
}

const EmployeeSelfService: React.FC<EmployeeSelfServiceProps> = ({
  employees,
  attendanceRecords,
  leaveRequests,
  onUpdateEmployee,
  onAddAttendanceRecord,
  onAddLeaveRequest
}) => {
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [selfServiceData, setSelfServiceData] = useState<SelfServiceData | null>(null);
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [showLeaveRequest, setShowLeaveRequest] = useState(false);
  const [showAttendanceHistory, setShowAttendanceHistory] = useState(false);
  const [profileFormData, setProfileFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    emergencyContact: {
      name: '',
      phone: '',
      relationship: ''
    },
    personalInfo: {
      dateOfBirth: '',
      gender: '',
      maritalStatus: '',
      nationality: ''
    }
  });

  // Load self-service data from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('selfServiceData');
    if (saved) {
      setSelfServiceData(JSON.parse(saved));
    }
  }, []);

  // Save self-service data to localStorage
  useEffect(() => {
    if (selfServiceData) {
      localStorage.setItem('selfServiceData', JSON.stringify(selfServiceData));
    }
  }, [selfServiceData]);

  const handleEmployeeSelect = (employeeId: string) => {
    const employee = employees.find(emp => emp.id === employeeId);
    setSelectedEmployee(employee || null);
    
    if (employee) {
      setProfileFormData({
        name: employee.name,
        email: employee.email,
        phone: employee.phone || '',
        address: employee.address || '',
        emergencyContact: employee.emergencyContact || {
          name: '',
          phone: '',
          relationship: ''
        },
        personalInfo: {
          dateOfBirth: employee.personalInfo?.dateOfBirth ? employee.personalInfo.dateOfBirth.toISOString().split('T')[0] : '',
          gender: employee.personalInfo?.gender || '',
          maritalStatus: employee.personalInfo?.maritalStatus || '',
          nationality: employee.personalInfo?.nationality || ''
        }
      });
    }
  };

  const handleProfileUpdate = () => {
    if (!selectedEmployee) return;

    const updatedEmployee: Employee = {
      ...selectedEmployee,
      ...profileFormData,
      personalInfo: {
        ...profileFormData.personalInfo,
        dateOfBirth: profileFormData.personalInfo.dateOfBirth ? new Date(profileFormData.personalInfo.dateOfBirth) : undefined
      }
    };

    onUpdateEmployee(updatedEmployee);
    setSelectedEmployee(updatedEmployee);
    setShowProfileEdit(false);
    toast.success('Profile updated successfully');
  };

  const handleClockIn = () => {
    if (!selectedEmployee) return;

    const now = new Date();
    const todayRecord = attendanceRecords.find(record => 
      record.employeeId === selectedEmployee.id &&
      record.date.toDateString() === now.toDateString()
    );

    if (todayRecord && todayRecord.checkInTime) {
      toast.error('Already clocked in today');
      return;
    }

    const newRecord: AttendanceRecord = {
      id: Date.now().toString(),
      employeeId: selectedEmployee.id,
      date: now,
      checkInTime: now,
      checkOutTime: undefined,
      status: 'present',
      totalWorkHours: 0,
      overtimeHours: 0,
      notes: '',
      method: 'manual'
    };

    onAddAttendanceRecord(newRecord);
    toast.success('Clocked in successfully');
  };

  const handleClockOut = () => {
    if (!selectedEmployee) return;

    const now = new Date();
    const todayRecord = attendanceRecords.find(record => 
      record.employeeId === selectedEmployee.id &&
      record.date.toDateString() === now.toDateString()
    );

    if (!todayRecord || !todayRecord.checkInTime) {
      toast.error('Please clock in first');
      return;
    }

    if (todayRecord.checkOutTime) {
      toast.error('Already clocked out today');
      return;
    }

    const hoursWorked = (now.getTime() - todayRecord.checkInTime.getTime()) / (1000 * 60 * 60);
    const overtimeHours = Math.max(0, hoursWorked - 8);

    const updatedRecord: AttendanceRecord = {
      ...todayRecord,
      checkOutTime: now,
      totalWorkHours: hoursWorked,
      overtimeHours: overtimeHours
    };

    // Update the record in the parent component
    const updatedRecords = attendanceRecords.map(record => 
      record.id === todayRecord.id ? updatedRecord : record
    );
    
    localStorage.setItem('attendanceRecords', JSON.stringify(updatedRecords));
    toast.success('Clocked out successfully');
  };

  const getTodayAttendance = () => {
    if (!selectedEmployee) return null;
    
    const today = new Date();
    return attendanceRecords.find(record => 
      record.employeeId === selectedEmployee.id &&
      record.date.toDateString() === today.toDateString()
    );
  };

  const getAttendanceStats = () => {
    if (!selectedEmployee) return { present: 0, absent: 0, late: 0, total: 0 };
    
    const employeeRecords = attendanceRecords.filter(record => record.employeeId === selectedEmployee.id);
    const present = employeeRecords.filter(record => record.status === 'present').length;
    const absent = employeeRecords.filter(record => record.status === 'absent').length;
    const late = employeeRecords.filter(record => record.status === 'late').length;
    
    return { present, absent, late, total: employeeRecords.length };
  };

  const getRecentAttendance = () => {
    if (!selectedEmployee) return [];
    
    return attendanceRecords
      .filter(record => record.employeeId === selectedEmployee.id)
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 10);
  };

  const getRecentLeaveRequests = () => {
    if (!selectedEmployee) return [];
    
    return leaveRequests
      .filter(request => request.employeeId === selectedEmployee.id)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 5);
  };

  if (!selectedEmployee) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Employee Self-Service Portal</CardTitle>
            <CardDescription>Select an employee to access their self-service portal</CardDescription>
          </CardHeader>
          <CardContent>
            <Select onValueChange={handleEmployeeSelect}>
              <SelectTrigger>
                <SelectValue placeholder="Select employee" />
              </SelectTrigger>
              <SelectContent>
                {employees.map(employee => (
                  <SelectItem key={employee.id} value={employee.id}>{employee.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>
    );
  }

  const todayAttendance = getTodayAttendance();
  const attendanceStats = getAttendanceStats();
  const recentAttendance = getRecentAttendance();
  const recentLeaveRequests = getRecentLeaveRequests();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Employee Self-Service</h2>
          <p className="text-muted-foreground">Welcome back, {selectedEmployee.name}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowProfileEdit(true)}>
            <Edit className="h-4 w-4 mr-2" />
            Edit Profile
          </Button>
          <Button variant="outline" onClick={() => setShowLeaveRequest(true)}>
            <FileText className="h-4 w-4 mr-2" />
            Request Leave
          </Button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Time Tracking
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {todayAttendance ? (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Today's Status</p>
                <div className="flex items-center gap-2">
                  <Badge className={todayAttendance.checkInTime ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                    {todayAttendance.checkInTime ? 'Clocked In' : 'Not Clocked In'}
                  </Badge>
                  {todayAttendance.checkInTime && (
                    <span className="text-sm text-muted-foreground">
                      at {todayAttendance.checkInTime.toLocaleTimeString()}
                    </span>
                  )}
                </div>
                {todayAttendance.checkOutTime && (
                  <div className="flex items-center gap-2">
                    <Badge className="bg-blue-100 text-blue-800">Clocked Out</Badge>
                    <span className="text-sm text-muted-foreground">
                      at {todayAttendance.checkOutTime.toLocaleTimeString()}
                    </span>
                  </div>
                )}
                {todayAttendance.totalWorkHours && todayAttendance.totalWorkHours > 0 && (
                  <p className="text-sm font-medium">
                    Hours Worked: {todayAttendance.totalWorkHours.toFixed(1)}h
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No attendance record for today</p>
            )}
            
            <div className="flex gap-2">
            <Button 
              onClick={handleClockIn}
              disabled={!!(todayAttendance?.checkInTime && !todayAttendance?.checkOutTime)}
              className="flex-1"
            >
              Clock In
            </Button>
            <Button 
              onClick={handleClockOut}
              disabled={!todayAttendance?.checkInTime || !!todayAttendance?.checkOutTime}
              variant="outline"
              className="flex-1"
            >
              Clock Out
            </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Attendance Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{attendanceStats.present}</p>
                <p className="text-sm text-muted-foreground">Present</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600">{attendanceStats.absent}</p>
                <p className="text-sm text-muted-foreground">Absent</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-yellow-600">{attendanceStats.late}</p>
                <p className="text-sm text-muted-foreground">Late</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{attendanceStats.total}</p>
                <p className="text-sm text-muted-foreground">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Attendance</CardTitle>
            <CardDescription>Your recent attendance records</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentAttendance.length > 0 ? (
                recentAttendance.map((record) => (
                  <div key={record.id} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <p className="font-medium">{record.date.toLocaleDateString()}</p>
                      <p className="text-sm text-muted-foreground">
                        {record.checkInTime?.toLocaleTimeString()} - {record.checkOutTime?.toLocaleTimeString() || 'Not clocked out'}
                      </p>
                    </div>
                    <Badge className={
                      record.status === 'present' ? 'bg-green-100 text-green-800' :
                      record.status === 'absent' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }>
                      {record.status}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No attendance records found</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Leave Requests</CardTitle>
            <CardDescription>Your recent leave requests</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {recentLeaveRequests.length > 0 ? (
                recentLeaveRequests.map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-2 border rounded">
                    <div>
                      <p className="font-medium">{request.leaveType?.name || 'Leave Request'}</p>
                      <p className="text-sm text-muted-foreground">
                        {request.startDate?.toLocaleDateString()} - {request.endDate?.toLocaleDateString()}
                      </p>
                    </div>
                    <Badge className={
                      request.status === 'approved' ? 'bg-green-100 text-green-800' :
                      request.status === 'rejected' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }>
                      {request.status}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No leave requests found</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Profile Edit Modal */}
      <Dialog open={showProfileEdit} onOpenChange={setShowProfileEdit}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>
              Update your personal information
            </DialogDescription>
          </DialogHeader>
          <ProfileEditForm
            formData={profileFormData}
            setFormData={setProfileFormData}
            onSave={handleProfileUpdate}
            onCancel={() => setShowProfileEdit(false)}
          />
        </DialogContent>
      </Dialog>

      {/* Leave Request Modal */}
      <Dialog open={showLeaveRequest} onOpenChange={setShowLeaveRequest}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Leave</DialogTitle>
            <DialogDescription>
              Submit a new leave request
            </DialogDescription>
          </DialogHeader>
          <LeaveRequestForm
            employeeId={selectedEmployee.id}
            onSubmit={(request) => {
              onAddLeaveRequest(request);
              setShowLeaveRequest(false);
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Profile Edit Form Component
const ProfileEditForm: React.FC<{
  formData: any;
  setFormData: (data: any) => void;
  onSave: () => void;
  onCancel: () => void;
}> = ({ formData, setFormData, onSave, onCancel }) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Name</label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Email</label>
          <Input
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Phone</label>
          <Input
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>
        <div>
          <label className="text-sm font-medium">Date of Birth</label>
          <Input
            type="date"
            value={formData.personalInfo.dateOfBirth}
            onChange={(e) => setFormData({ 
              ...formData, 
              personalInfo: { ...formData.personalInfo, dateOfBirth: e.target.value }
            })}
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">Address</label>
        <Input
          value={formData.address}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Gender</label>
          <Select 
            value={formData.personalInfo.gender} 
            onValueChange={(value: string) => setFormData({ 
              ...formData, 
              personalInfo: { ...formData.personalInfo, gender: value }
            })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-sm font-medium">Marital Status</label>
          <Select 
            value={formData.personalInfo.maritalStatus} 
            onValueChange={(value: string) => setFormData({ 
              ...formData, 
              personalInfo: { ...formData.personalInfo, maritalStatus: value }
            })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="single">Single</SelectItem>
              <SelectItem value="married">Married</SelectItem>
              <SelectItem value="divorced">Divorced</SelectItem>
              <SelectItem value="widowed">Widowed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex gap-2 pt-4">
        <Button onClick={onSave} className="flex-1">
          <Save className="h-4 w-4 mr-2" />
          Save Changes
        </Button>
        <Button onClick={onCancel} variant="outline" className="flex-1">
          <X className="h-4 w-4 mr-2" />
          Cancel
        </Button>
      </div>
    </div>
  );
};

// Leave Request Form Component
const LeaveRequestForm: React.FC<{
  employeeId: string;
  onSubmit: (request: any) => void;
}> = ({ employeeId, onSubmit }) => {
  const [formData, setFormData] = useState({
    leaveTypeId: '',
    startDate: '',
    endDate: '',
    reason: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      employeeId,
      startDate: new Date(formData.startDate),
      endDate: new Date(formData.endDate),
      createdAt: new Date(),
      status: 'pending'
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm font-medium">Leave Type</label>
        <Select value={formData.leaveTypeId} onValueChange={(value: string) => setFormData({ ...formData, leaveTypeId: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select leave type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="annual">Annual Leave</SelectItem>
            <SelectItem value="sick">Sick Leave</SelectItem>
            <SelectItem value="personal">Personal Leave</SelectItem>
            <SelectItem value="emergency">Emergency Leave</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Start Date</label>
          <Input
            type="date"
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium">End Date</label>
          <Input
            type="date"
            value={formData.endDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
            required
          />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">Reason</label>
        <Input
          value={formData.reason}
          onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
          placeholder="Reason for leave"
          required
        />
      </div>

      <Button type="submit" className="w-full">
        Submit Request
      </Button>
    </form>
  );
};

export default EmployeeSelfService;
