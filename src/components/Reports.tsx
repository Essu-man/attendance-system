'use client';

import React, { useState, useMemo } from 'react';
import { FileText, Download, Calendar, Users, TrendingUp, BarChart3, Filter, Search, Eye, Printer, Mail, Clock, Building, PieChart as PieChartIcon } from 'lucide-react';
import { Employee, AttendanceRecord, AttendanceReport, Branch, Department, AttendanceTrend } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

interface ReportsProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
  branches: Branch[];
  departments: Department[];
}

export default function Reports({ employees, attendanceRecords, branches, departments }: ReportsProps) {
  const [selectedReport, setSelectedReport] = useState('attendance');
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    end: new Date()
  });
  const [filters, setFilters] = useState({
    departments: [] as string[],
    branches: [] as string[],
    employees: [] as string[],
    status: [] as string[]
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<AttendanceReport | null>(null);

  const reportTypes = [
    { id: 'attendance', name: 'Attendance Report', icon: Calendar, description: 'Detailed attendance analysis' },
    { id: 'employee', name: 'Employee Performance', icon: Users, description: 'Individual performance metrics' },
    { id: 'analytics', name: 'Analytics Dashboard', icon: TrendingUp, description: 'Advanced analytics and trends' },
    { id: 'summary', name: 'Executive Summary', icon: BarChart3, description: 'High-level overview report' },
    { id: 'overtime', name: 'Overtime Report', icon: Clock, description: 'Overtime tracking and analysis' },
    { id: 'leave', name: 'Leave Management', icon: Calendar, description: 'Leave requests and approvals' },
  ];

  // Filter data based on selected criteria
  const filteredData = useMemo(() => {
    let filtered = attendanceRecords.filter(record => {
      const recordDate = new Date(record.date);
      return recordDate >= dateRange.start && recordDate <= dateRange.end;
    });

    if (filters.departments.length > 0) {
      const employeeIds = employees
        .filter(emp => filters.departments.includes(emp.department))
        .map(emp => emp.id);
      filtered = filtered.filter(record => employeeIds.includes(record.employeeId));
    }

    if (filters.branches.length > 0) {
      const employeeIds = employees
        .filter(emp => filters.branches.includes(emp.branchId))
        .map(emp => emp.id);
      filtered = filtered.filter(record => employeeIds.includes(record.employeeId));
    }

    if (filters.employees.length > 0) {
      filtered = filtered.filter(record => filters.employees.includes(record.employeeId));
    }

    if (filters.status.length > 0) {
      filtered = filtered.filter(record => filters.status.includes(record.status));
    }

    return filtered;
  }, [attendanceRecords, employees, dateRange, filters]);

  // Calculate report data
  const reportData = useMemo(() => {
    const totalRecords = filteredData.length;
    const presentDays = filteredData.filter(r => r.status === 'present').length;
    const absentDays = filteredData.filter(r => r.status === 'absent').length;
    const lateDays = filteredData.filter(r => r.status === 'late').length;
    const averageHours = filteredData.reduce((sum, r) => sum + (r.totalWorkHours || 0), 0) / totalRecords || 0;
    const overtimeHours = filteredData.reduce((sum, r) => sum + (r.overtimeHours || 0), 0);

    return {
      totalRecords,
      presentDays,
      absentDays,
      lateDays,
      averageHours,
      overtimeHours,
      attendanceRate: totalRecords > 0 ? (presentDays / totalRecords) * 100 : 0
    };
  }, [filteredData]);

  // Generate attendance trends
  const attendanceTrends = useMemo(() => {
    const trends: AttendanceTrend[] = [];
    const currentDate = new Date(dateRange.start);
    
    while (currentDate <= dateRange.end) {
      const dayRecords = filteredData.filter(record => {
        const recordDate = new Date(record.date);
        return recordDate.toDateString() === currentDate.toDateString();
      });
      
      const presentCount = dayRecords.filter(r => r.status === 'present').length;
      const absentCount = dayRecords.filter(r => r.status === 'absent').length;
      const lateCount = dayRecords.filter(r => r.status === 'late').length;
      const totalCount = dayRecords.length;
      
      trends.push({
        period: currentDate.toLocaleDateString(),
        attendanceRate: totalCount > 0 ? (presentCount / totalCount) * 100 : 0,
        presentCount,
        absentCount,
        lateCount,
        averageHours: dayRecords.reduce((sum, r) => sum + (r.totalWorkHours || 0), 0) / totalCount || 0,
        overtimeHours: dayRecords.reduce((sum, r) => sum + (r.overtimeHours || 0), 0)
      });
      
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return trends;
  }, [filteredData, dateRange]);

  const generateReport = async () => {
    setIsGenerating(true);
    
    try {
      // Simulate report generation
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const report: AttendanceReport = {
        id: `report_${Date.now()}`,
        name: `${reportTypes.find(r => r.id === selectedReport)?.name} - ${dateRange.start.toLocaleDateString()} to ${dateRange.end.toLocaleDateString()}`,
        dateRange,
        filters,
        generatedAt: new Date(),
        data: reportData
      };
      
      setGeneratedReport(report);
      toast.success('Report generated successfully!');
    } catch (error) {
      toast.error('Failed to generate report');
    } finally {
      setIsGenerating(false);
    }
  };

  const exportToPDF = () => {
    toast.success('PDF export started!');
    // Implement PDF export logic
  };

  const exportToExcel = () => {
    toast.success('Excel export started!');
    // Implement Excel export logic
  };

  const sendEmail = () => {
    toast.success('Report sent via email!');
    // Implement email sending logic
  };

  return (
    <div className="w-full h-full space-y-4 sm:space-y-6">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Generate comprehensive reports and analytics
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={generateReport} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Generating...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Generate Report
              </>
            )}
          </Button>
        </div>
      </motion.div>

      {/* Report Type Selection */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {reportTypes.map((report) => {
          const Icon = report.icon;
          return (
            <Card
              key={report.id}
              className={`cursor-pointer transition-all hover:shadow-lg ${
                selectedReport === report.id ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => setSelectedReport(report.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <Icon className="h-8 w-8 text-primary" />
                  <div>
                    <h3 className="font-semibold text-foreground">{report.name}</h3>
                    <p className="text-sm text-muted-foreground">{report.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </motion.div>

      {/* Filters and Date Range */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>Date Range</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground">Start Date</label>
                <Input
                  type="date"
                  value={dateRange.start.toISOString().split('T')[0]}
                  onChange={(e) => setDateRange(prev => ({ ...prev, start: new Date(e.target.value) }))}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">End Date</label>
                <Input
                  type="date"
                  value={dateRange.end.toISOString().split('T')[0]}
                  onChange={(e) => setDateRange(prev => ({ ...prev, end: new Date(e.target.value) }))}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Filter className="h-5 w-5" />
              <span>Filters</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground">Departments</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select departments" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map(dept => (
                      <SelectItem key={dept.id} value={dept.id}>{dept.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground">Branches</label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select branches" />
                  </SelectTrigger>
                  <SelectContent>
                    {branches.map(branch => (
                      <SelectItem key={branch.id} value={branch.id}>{branch.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Report Preview */}
      {generatedReport && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-6"
        >
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>{generatedReport.name}</CardTitle>
                  <CardDescription>
                    Generated on {generatedReport.generatedAt.toLocaleString()}
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={exportToPDF}>
                    <Download className="h-4 w-4 mr-2" />
                    PDF
                  </Button>
                  <Button variant="outline" onClick={exportToExcel}>
                    <FileText className="h-4 w-4 mr-2" />
                    Excel
                  </Button>
                  <Button variant="outline" onClick={sendEmail}>
                    <Mail className="h-4 w-4 mr-2" />
                    Email
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Summary Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary">{reportData.totalRecords}</div>
                  <div className="text-sm text-muted-foreground">Total Records</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{reportData.presentDays}</div>
                  <div className="text-sm text-muted-foreground">Present Days</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{reportData.absentDays}</div>
                  <div className="text-sm text-muted-foreground">Absent Days</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{reportData.attendanceRate.toFixed(1)}%</div>
                  <div className="text-sm text-muted-foreground">Attendance Rate</div>
                </div>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Attendance Trends</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={attendanceTrends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="period" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="attendanceRate" stroke="#8884d8" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Status Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={[
                            { name: 'Present', value: reportData.presentDays, color: '#10b981' },
                            { name: 'Absent', value: reportData.absentDays, color: '#ef4444' },
                            { name: 'Late', value: reportData.lateDays, color: '#f59e0b' }
                          ]}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          dataKey="value"
                        >
                          {[
                            { name: 'Present', value: reportData.presentDays, color: '#10b981' },
                            { name: 'Absent', value: reportData.absentDays, color: '#ef4444' },
                            { name: 'Late', value: reportData.lateDays, color: '#f59e0b' }
                          ].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}