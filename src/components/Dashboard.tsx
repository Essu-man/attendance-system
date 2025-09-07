'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Clock, CheckCircle, XCircle, AlertCircle, Fingerprint, 
  TrendingUp, TrendingDown, Home, Calendar, Activity, Zap,
  Briefcase, Timer, Target, Award
} from 'lucide-react';
import { Employee, AttendanceRecord, AttendanceStats } from '@/types';
import { AnalyticsManager } from '@/utils/analytics';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface DashboardProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
}

export default function Dashboard({ employees, attendanceRecords }: DashboardProps) {
  const [stats, setStats] = useState<AttendanceStats | null>(null);
  const [recentAttendance, setRecentAttendance] = useState<AttendanceRecord[]>([]);
  const [attendanceTrends, setAttendanceTrends] = useState<any[]>([]);
  const [topPerformers, setTopPerformers] = useState<any[]>([]);
  const [insights, setInsights] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    calculateStats();
    getRecentAttendance();
    getAttendanceTrends();
    getTopPerformers();
    getInsights();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      calculateStats();
      getRecentAttendance();
    }, 30000);

    return () => clearInterval(interval);
  }, [employees, attendanceRecords]);

  const calculateStats = () => {
    const newStats = AnalyticsManager.calculateAttendanceStats(employees, attendanceRecords);
    setStats(newStats);
    setIsLoading(false);
  };

  const getRecentAttendance = () => {
    const today = new Date();
    const todayRecords = attendanceRecords
      .filter(record => {
        const recordDate = new Date(record.date);
        return recordDate.toDateString() === today.toDateString();
      })
      .sort((a, b) => new Date(b.checkInTime || b.date).getTime() - new Date(a.checkInTime || a.date).getTime())
      .slice(0, 8);

    setRecentAttendance(todayRecords);
  };

  const getAttendanceTrends = () => {
    const trends = AnalyticsManager.getAttendanceTrends(attendanceRecords, 7);
    setAttendanceTrends(trends);
  };

  const getTopPerformers = () => {
    const performers = AnalyticsManager.getTopPerformers(employees, attendanceRecords, 30);
    setTopPerformers(performers.slice(0, 5));
  };

  const getInsights = () => {
    const newInsights = AnalyticsManager.getAttendanceInsights(employees, attendanceRecords);
    setInsights(newInsights);
  };

  const getStatusIcon = (status: string) => {
    const iconProps = "h-4 w-4";
    switch (status) {
      case 'present':
        return <CheckCircle className={`${iconProps} text-green-500`} />;
      case 'late':
        return <AlertCircle className={`${iconProps} text-yellow-500`} />;
      case 'absent':
        return <XCircle className={`${iconProps} text-red-500`} />;
      case 'work-from-home':
        return <Home className={`${iconProps} text-blue-500`} />;
      case 'sick-leave':
        return <Activity className={`${iconProps} text-orange-500`} />;
      case 'vacation':
        return <Calendar className={`${iconProps} text-purple-500`} />;
      default:
        return <Clock className={`${iconProps} text-gray-500`} />;
    }
  };

  const getMethodIcon = (method: string) => {
    const iconProps = "h-4 w-4";
    switch (method) {
      case 'fingerprint':
        return <Fingerprint className={`${iconProps} text-blue-500`} />;
      case 'manual':
        return <Users className={`${iconProps} text-gray-500`} />;
      case 'card':
        return <Clock className={`${iconProps} text-purple-500`} />;
      case 'mobile-app':
        return <Zap className={`${iconProps} text-green-500`} />;
      default:
        return <Clock className={`${iconProps} text-gray-500`} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present': return 'text-green-600 bg-green-50 border-green-200';
      case 'late': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'absent': return 'text-red-600 bg-red-50 border-red-200';
      case 'work-from-home': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'sick-leave': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'vacation': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'attendance': return <TrendingDown className="h-5 w-5 text-red-500" />;
      case 'punctuality': return <Clock className="h-5 w-5 text-yellow-500" />;
      case 'overtime': return <Timer className="h-5 w-5 text-orange-500" />;
      case 'workplace': return <Home className="h-5 w-5 text-blue-500" />;
      default: return <Activity className="h-5 w-5 text-gray-500" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="w-full h-full space-y-4 sm:space-y-6">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Employee Attendance Dashboard</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            {new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span>Live</span>
        </div>
      </motion.div>

      {/* Main Stats Cards */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
      >
        <Card className="hover:shadow-lg transition-all duration-200">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Total Employees</p>
                <p className="text-2xl sm:text-3xl font-bold text-foreground mt-1">{stats.totalEmployees}</p>
              </div>
              <div className="p-2 sm:p-3 bg-primary/10 rounded-lg">
                <Users className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-200">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Present Today</p>
                <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-1">{stats.presentToday}</p>
              </div>
              <div className="p-2 sm:p-3 bg-green-100 rounded-lg">
                <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-200">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Absent Today</p>
                <p className="text-2xl sm:text-3xl font-bold text-red-600 mt-1">{stats.absentToday}</p>
              </div>
              <div className="p-2 sm:p-3 bg-red-100 rounded-lg">
                <XCircle className="h-5 w-5 sm:h-6 sm:w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-200">
          <CardContent className="p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-xs sm:text-sm font-medium text-muted-foreground">Attendance Rate</p>
                <p className="text-2xl sm:text-3xl font-bold text-purple-600 mt-1">{stats.attendanceRate}%</p>
              </div>
              <div className="p-2 sm:p-3 bg-purple-100 rounded-lg">
                <Target className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Secondary Stats */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6"
      >
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center">
              <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500" />
              <div className="ml-2 sm:ml-3">
                <p className="text-xs sm:text-sm text-muted-foreground">Late Arrivals</p>
                <p className="text-lg sm:text-xl font-semibold text-foreground">{stats.lateToday}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center">
              <Home className="h-4 w-4 sm:h-5 sm:w-5 text-blue-500" />
              <div className="ml-2 sm:ml-3">
                <p className="text-xs sm:text-sm text-muted-foreground">Work from Home</p>
                <p className="text-lg sm:text-xl font-semibold text-foreground">{stats.workFromHomeToday}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center">
              <Timer className="h-4 w-4 sm:h-5 sm:w-5 text-orange-500" />
              <div className="ml-2 sm:ml-3">
                <p className="text-xs sm:text-sm text-muted-foreground">Overtime Hours</p>
                <p className="text-lg sm:text-xl font-semibold text-foreground">{stats.overtimeHours}h</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center">
              <Award className="h-4 w-4 sm:h-5 sm:w-5 text-green-500" />
              <div className="ml-2 sm:ml-3">
                <p className="text-xs sm:text-sm text-muted-foreground">Punctuality</p>
                <p className="text-lg sm:text-xl font-semibold text-foreground">{stats.punctualityRate}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Charts and Analytics */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
        {/* Attendance Trend Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>7-Day Attendance Trend</CardTitle>
              <CardDescription>Track attendance patterns over the past week</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={attendanceTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="present" stroke="#10b981" strokeWidth={2} name="Present" />
                  <Line type="monotone" dataKey="absent" stroke="#ef4444" strokeWidth={2} name="Absent" />
                  <Line type="monotone" dataKey="late" stroke="#f59e0b" strokeWidth={2} name="Late" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest attendance records for today</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                <AnimatePresence>
                  {recentAttendance.length > 0 ? (
                    recentAttendance.map((record, index) => {
                      const employee = employees.find(emp => emp.id === record.employeeId);
                      return (
                        <motion.div
                          key={record.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex items-center justify-between py-3 px-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                        >
                          <div className="flex items-center space-x-3">
                            {getStatusIcon(record.status)}
                            <div>
                              <p className="text-sm font-medium text-foreground">
                                {employee?.name || 'Unknown Employee'}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {record.checkInTime 
                                  ? new Date(record.checkInTime).toLocaleTimeString()
                                  : 'No check-in time'
                                }
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {getMethodIcon(record.method)}
                            <Badge variant="outline" className={getStatusColor(record.status)}>
                              {record.status.replace('-', ' ')}
                            </Badge>
                          </div>
                        </motion.div>
                      );
                    })
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Activity className="h-12 w-12 mx-auto mb-2 text-muted-foreground/50" />
                      <p>No attendance records for today</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Top Performers and Insights */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
        {/* Top Performers */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Top Performers</CardTitle>
              <CardDescription>Employees with the highest attendance rates</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topPerformers.map((performer, index) => (
                  <div key={performer.employee.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-primary">#{index + 1}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{performer.employee.name}</p>
                        <p className="text-xs text-muted-foreground">{performer.employee.department}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-green-600">{performer.attendanceRate}%</p>
                      <p className="text-xs text-muted-foreground">{performer.totalDays} days</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Insights */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Insights & Alerts</CardTitle>
              <CardDescription>Smart insights about your attendance patterns</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {insights.length > 0 ? (
                  insights.map((insight, index) => (
                    <div key={index} className={`p-3 rounded-lg border-l-4 ${
                      insight.severity === 'high' ? 'bg-red-50 border-red-400' :
                      insight.severity === 'medium' ? 'bg-yellow-50 border-yellow-400' :
                      'bg-blue-50 border-blue-400'
                    }`}>
                      <div className="flex items-start space-x-2">
                        {getInsightIcon(insight.type)}
                        <div>
                          <p className="text-sm font-medium text-foreground">{insight.message}</p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <TrendingUp className="h-12 w-12 mx-auto mb-2 text-muted-foreground/50" />
                    <p>All systems running smoothly!</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
