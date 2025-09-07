'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { Users, Calendar, BarChart3, Settings, Bell, Search, Filter, Building2, Clock, UserCheck, FileText } from 'lucide-react';
import Dashboard from '@/components/Dashboard';
import EmployeeManagement from '@/components/EmployeeManagement';
import AttendanceForm from '@/components/AttendanceForm';
import Reports from '@/components/Reports';
import DepartmentManagement from '@/components/DepartmentManagement';
import LeaveManagement from '@/components/LeaveManagement';
import OvertimeTracking from '@/components/OvertimeTracking';
import EmployeeSelfService from '@/components/EmployeeSelfService';
import { Employee, AttendanceRecord, Notification } from '@/types';
import { NotificationManager, NotificationTemplates } from '@/utils/notifications';
import { AnalyticsManager } from '@/utils/analytics';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const notificationManager = NotificationManager.getInstance();

  // Load data from localStorage on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const savedEmployees = localStorage.getItem('employees');
        const savedAttendance = localStorage.getItem('attendanceRecords');
        
        if (savedEmployees) {
          const parsedEmployees = JSON.parse(savedEmployees).map((emp: any) => ({
            ...emp,
            hireDate: new Date(emp.hireDate),
            createdAt: new Date(emp.createdAt),
            lastLogin: emp.lastLogin ? new Date(emp.lastLogin) : undefined,
            totalWorkDays: emp.totalWorkDays || 0,
            totalPresentDays: emp.totalPresentDays || 0,
            attendanceRate: emp.attendanceRate || 0,
          }));
          setEmployees(parsedEmployees);
        }
        
        if (savedAttendance) {
          const parsedAttendance = JSON.parse(savedAttendance).map((record: any) => ({
            ...record,
            date: new Date(record.date),
            checkInTime: record.checkInTime ? new Date(record.checkInTime) : undefined,
            checkOutTime: record.checkOutTime ? new Date(record.checkOutTime) : undefined,
            breakStartTime: record.breakStartTime ? new Date(record.breakStartTime) : undefined,
            breakEndTime: record.breakEndTime ? new Date(record.breakEndTime) : undefined,
          }));
          setAttendanceRecords(parsedAttendance);
        }

        // Load notifications
        notificationManager.loadFromStorage();
        setNotifications(notificationManager.getNotifications());

        // Request notification permission (with error handling)
        if (notificationManager.isSupported()) {
          try {
            await notificationManager.requestNotificationPermission();
          } catch (error) {
            console.warn('Notification permission request failed:', error);
          }
        }
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    if (employees.length > 0) {
      localStorage.setItem('employees', JSON.stringify(employees));
    }
  }, [employees]);

  useEffect(() => {
    if (attendanceRecords.length > 0) {
      localStorage.setItem('attendanceRecords', JSON.stringify(attendanceRecords));
    }
  }, [attendanceRecords]);

  // Update employee statistics when attendance records change
  useEffect(() => {
    if (employees.length > 0 && attendanceRecords.length > 0) {
      const updatedEmployees = employees.map(employee => {
        const empRecords = attendanceRecords.filter(record => record.employeeId === employee.id);
        const presentDays = empRecords.filter(record => 
          ['present', 'late', 'work-from-home'].includes(record.status)
        ).length;
        const totalDays = empRecords.length;
        const attendanceRate = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

        return {
          ...employee,
          totalWorkDays: totalDays,
          totalPresentDays: presentDays,
          attendanceRate: Math.round(attendanceRate * 100) / 100,
        };
      });

      setEmployees(updatedEmployees);
    }
  }, [attendanceRecords]);

  const handleAttendanceSubmit = (newRecords: AttendanceRecord[]) => {
    setAttendanceRecords(newRecords);
    
    // Add notification
    const latestRecord = newRecords[newRecords.length - 1];
    const employee = employees.find(emp => emp.id === latestRecord.employeeId);
    if (employee) {
      notificationManager.addNotification(
        NotificationTemplates.attendanceMarked(employee.name, latestRecord.method)
      );
      setNotifications(notificationManager.getNotifications());
    }
  };

  const handleEmployeesChange = (newEmployees: Employee[]) => {
    setEmployees(newEmployees);
    
    // Add notification for new employees
    if (newEmployees.length > employees.length) {
      const newEmployee = newEmployees.find(emp => 
        !employees.some(oldEmp => oldEmp.id === emp.id)
      );
      if (newEmployee) {
        notificationManager.addNotification(
          NotificationTemplates.employeeAdded(newEmployee.name)
        );
        setNotifications(notificationManager.getNotifications());
      }
    }
  };

  const markNotificationAsRead = (notificationId: string) => {
    notificationManager.markAsRead(notificationId);
    setNotifications(notificationManager.getNotifications());
  };

  const markAllNotificationsAsRead = () => {
    notificationManager.markAllAsRead();
    setNotifications(notificationManager.getNotifications());
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'attendance', label: 'Take Attendance', icon: Calendar },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'departments', label: 'Departments', icon: Building2 },
    { id: 'leave', label: 'Leave Management', icon: FileText },
    { id: 'overtime', label: 'Overtime', icon: Clock },
    { id: 'self-service', label: 'Self Service', icon: UserCheck },
    { id: 'reports', label: 'Reports', icon: Settings },
  ];

  const renderActiveComponent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard employees={employees} attendanceRecords={attendanceRecords} />;
      case 'attendance':
        return <AttendanceForm employees={employees} onAttendanceSubmit={handleAttendanceSubmit} />;
      case 'employees':
        return <EmployeeManagement employees={employees} onEmployeesChange={handleEmployeesChange} />;
      case 'departments':
        return <DepartmentManagement 
          departments={[]} 
          branches={[]} 
          employees={employees} 
          onDepartmentsChange={() => {}} 
          onBranchesChange={() => {}} 
        />;
      case 'leave':
        return <LeaveManagement employees={employees} onUpdateEmployee={(employee) => {
          const updatedEmployees = employees.map(emp => emp.id === employee.id ? employee : emp);
          handleEmployeesChange(updatedEmployees);
        }} />;
      case 'overtime':
        return <OvertimeTracking employees={employees} onUpdateEmployee={(employee) => {
          const updatedEmployees = employees.map(emp => emp.id === employee.id ? employee : emp);
          handleEmployeesChange(updatedEmployees);
        }} />;
      case 'self-service':
        return <EmployeeSelfService 
          employees={employees} 
          attendanceRecords={attendanceRecords}
          leaveRequests={[]}
          onUpdateEmployee={(employee) => {
            const updatedEmployees = employees.map(emp => emp.id === employee.id ? employee : emp);
            handleEmployeesChange(updatedEmployees);
          }}
          onAddAttendanceRecord={(record) => setAttendanceRecords(prev => [...prev, record])}
          onAddLeaveRequest={(request) => {/* Handle leave request */}}
        />;
      case 'reports':
        return <Reports 
          employees={employees} 
          attendanceRecords={attendanceRecords}
          branches={[]}
          departments={[]}
        />;
      default:
        return <Dashboard employees={employees} attendanceRecords={attendanceRecords} />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading attendance system...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
      
      {/* Header */}
      <header className="bg-background shadow-sm border-b sticky top-0 z-40">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 10 }}
              >
                <Calendar className="h-8 w-8 text-primary" />
              </motion.div>
              <h1 className="ml-3 text-lg sm:text-xl font-semibold text-foreground">
                <span className="hidden sm:inline">Employee Attendance System</span>
                <span className="sm:hidden">EAS</span>
              </h1>
            </div>
            
            <div className="flex items-center space-x-2 sm:space-x-4">
              {/* Search */}
              <div className="relative hidden sm:block">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search employees..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-60 lg:w-80"
                />
              </div>

              {/* Mobile Search Button */}
              <Button
                variant="ghost"
                size="icon"
                className="sm:hidden"
                onClick={() => {/* Add mobile search functionality */}}
              >
                <Search className="h-5 w-5" />
              </Button>

              {/* Notifications */}
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative"
                >
                  <Bell className="h-5 w-5" />
                  {notificationManager.getUnreadCount() > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                    >
                      {notificationManager.getUnreadCount()}
                    </Badge>
                  )}
                </Button>

                {/* Notifications Dropdown */}
                <AnimatePresence>
                  {showNotifications && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-80 z-50"
                    >
                      <Card className="shadow-lg">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">Notifications</CardTitle>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={markAllNotificationsAsRead}
                              className="text-primary hover:text-primary/80"
                            >
                              Mark all read
                            </Button>
                          </div>
                        </CardHeader>
                        <CardContent className="p-0">
                          <div className="max-h-96 overflow-y-auto">
                            {notifications.length > 0 ? (
                              notifications.slice(0, 10).map((notification) => (
                                <div
                                  key={notification.id}
                                  onClick={() => markNotificationAsRead(notification.id)}
                                  className={`p-4 border-b hover:bg-muted/50 cursor-pointer transition-colors ${
                                    !notification.read ? 'bg-primary/5' : ''
                                  }`}
                                >
                                  <div className="flex items-start space-x-3">
                                    <div className={`w-2 h-2 rounded-full mt-2 ${
                                      notification.type === 'success' ? 'bg-green-500' :
                                      notification.type === 'error' ? 'bg-red-500' :
                                      notification.type === 'warning' ? 'bg-yellow-500' :
                                      'bg-blue-500'
                                    }`} />
                                    <div className="flex-1">
                                      <p className="text-sm font-medium text-foreground">
                                        {notification.title}
                                      </p>
                                      <p className="text-sm text-muted-foreground mt-1">
                                        {notification.message}
                                      </p>
                                      <p className="text-xs text-muted-foreground/70 mt-1">
                                        {new Date(notification.timestamp).toLocaleTimeString()}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              ))
                            ) : (
                              <div className="p-8 text-center text-muted-foreground">
                                <Bell className="h-12 w-12 mx-auto mb-2 text-muted-foreground/50" />
                                <p>No notifications</p>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-background shadow-sm border-b">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <motion.div
                  key={tab.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-shrink-0"
                >
                  <Button
                    variant={activeTab === tab.id ? "default" : "ghost"}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center px-3 sm:px-4 py-3 sm:py-4 text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                      activeTab === tab.id
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                    }`}
                  >
                    <Icon className="h-4 w-4 mr-1 sm:mr-2" />
                    <span className="hidden xs:inline">{tab.label}</span>
                    <span className="xs:hidden">{tab.label.split(' ')[0]}</span>
                  </Button>
                </motion.div>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="w-full h-full"
          >
            {renderActiveComponent()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
