'use client';

import React, { useState, useEffect } from 'react';
import { Download, Calendar, BarChart3, TrendingUp, Clock, Users } from 'lucide-react';
import { Employee, AttendanceRecord } from '@/types';

interface ReportsProps {
  employees: Employee[];
  attendanceRecords: AttendanceRecord[];
}

export default function Reports({ employees, attendanceRecords }: ReportsProps) {
  const [selectedDateRange, setSelectedDateRange] = useState({
    start: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [filteredRecords, setFilteredRecords] = useState<AttendanceRecord[]>([]);

  const departments = ['all', ...Array.from(new Set(employees.map(emp => emp.department)))];

  useEffect(() => {
    filterRecords();
  }, [selectedDateRange, selectedDepartment, attendanceRecords]);

  const filterRecords = () => {
    let filtered = attendanceRecords.filter(record => {
      const recordDate = new Date(record.date);
      const startDate = new Date(selectedDateRange.start);
      const endDate = new Date(selectedDateRange.end);
      
      return recordDate >= startDate && recordDate <= endDate;
    });

    if (selectedDepartment !== 'all') {
      const departmentEmployees = employees
        .filter(emp => emp.department === selectedDepartment)
        .map(emp => emp.id);
      
      filtered = filtered.filter(record => 
        departmentEmployees.includes(record.employeeId)
      );
    }

    setFilteredRecords(filtered);
  };

  const generateReport = () => {
    const reportData = {
      dateRange: selectedDateRange,
      department: selectedDepartment,
      totalRecords: filteredRecords.length,
      employees: employees.filter(emp => 
        selectedDepartment === 'all' || emp.department === selectedDepartment
      ).map(emp => {
        const empRecords = filteredRecords.filter(record => record.employeeId === emp.id);
        const presentDays = empRecords.filter(record => 
          record.status === 'present' || record.status === 'late'
        ).length;
        const totalDays = empRecords.length;
        const attendanceRate = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

        return {
          name: emp.name,
          employeeId: emp.employeeId,
          department: emp.department,
          totalDays,
          presentDays,
          attendanceRate: Math.round(attendanceRate),
          records: empRecords,
        };
      }),
    };

    // Create and download CSV
    const csvContent = generateCSV(reportData);
    downloadCSV(csvContent, `attendance_report_${selectedDateRange.start}_to_${selectedDateRange.end}.csv`);
  };

  const generateCSV = (data: any) => {
    const headers = ['Employee Name', 'Employee ID', 'Department', 'Total Days', 'Present Days', 'Attendance Rate (%)'];
    const rows = data.employees.map((emp: any) => [
      emp.name,
      emp.employeeId,
      emp.department,
      emp.totalDays,
      emp.presentDays,
      emp.attendanceRate,
    ]);

    return [headers, ...rows].map(row => row.join(',')).join('\n');
  };

  const downloadCSV = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getAttendanceStats = () => {
    const totalDays = filteredRecords.length;
    const presentDays = filteredRecords.filter(record => 
      record.status === 'present' || record.status === 'late'
    ).length;
    const lateDays = filteredRecords.filter(record => record.status === 'late').length;
    const absentDays = filteredRecords.filter(record => record.status === 'absent').length;
    const attendanceRate = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

    return {
      totalDays,
      presentDays,
      lateDays,
      absentDays,
      attendanceRate: Math.round(attendanceRate),
    };
  };

  const stats = getAttendanceStats();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Attendance Reports</h1>
        <button
          onClick={generateReport}
          className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
        >
          <Download className="h-4 w-4 mr-2" />
          Download Report
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Filter Options</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={selectedDateRange.start}
              onChange={(e) => setSelectedDateRange({
                ...selectedDateRange,
                start: e.target.value
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={selectedDateRange.end}
              onChange={(e) => setSelectedDateRange({
                ...selectedDateRange,
                end: e.target.value
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Department
            </label>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {departments.map(dept => (
                <option key={dept} value={dept}>
                  {dept === 'all' ? 'All Departments' : dept}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <BarChart3 className="h-8 w-8 text-blue-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Records</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.totalDays}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <TrendingUp className="h-8 w-8 text-green-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Present Days</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.presentDays}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <Clock className="h-8 w-8 text-yellow-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Late Days</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.lateDays}</p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-purple-500" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Attendance Rate</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.attendanceRate}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Report Table */}
      <div className="bg-white shadow-sm rounded-lg border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Detailed Report</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Days
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Present Days
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Attendance Rate
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {employees
                .filter(emp => selectedDepartment === 'all' || emp.department === selectedDepartment)
                .map(employee => {
                  const empRecords = filteredRecords.filter(record => record.employeeId === employee.id);
                  const presentDays = empRecords.filter(record => 
                    record.status === 'present' || record.status === 'late'
                  ).length;
                  const totalDays = empRecords.length;
                  const attendanceRate = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

                  return (
                    <tr key={employee.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{employee.name}</div>
                          <div className="text-sm text-gray-500">{employee.employeeId}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {employee.department}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {totalDays}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {presentDays}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          attendanceRate >= 90
                            ? 'bg-green-100 text-green-800'
                            : attendanceRate >= 70
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {Math.round(attendanceRate)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
