'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Clock, 
  DollarSign, 
  TrendingUp, 
  User, 
  Calendar,
  Plus,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  Search,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { OvertimeRecord, Employee } from '@/types';
import toast from 'react-hot-toast';

interface OvertimeTrackingProps {
  employees: Employee[];
  onUpdateEmployee: (employee: Employee) => void;
}

const OvertimeTracking: React.FC<OvertimeTrackingProps> = ({ employees, onUpdateEmployee }) => {
  const [overtimeRecords, setOvertimeRecords] = useState<OvertimeRecord[]>([]);
  const [showAddOvertime, setShowAddOvertime] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<OvertimeRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  // Load overtime records from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('overtimeRecords');
    if (saved) {
      setOvertimeRecords(JSON.parse(saved));
    }
  }, []);

  // Save overtime records to localStorage
  useEffect(() => {
    localStorage.setItem('overtimeRecords', JSON.stringify(overtimeRecords));
  }, [overtimeRecords]);

  const handleAddOvertime = (overtimeRecord: Omit<OvertimeRecord, 'id' | 'createdAt' | 'status'>) => {
    const newOvertimeRecord: OvertimeRecord = {
      ...overtimeRecord,
      id: Date.now().toString(),
      createdAt: new Date(),
      status: 'pending'
    };
    setOvertimeRecords([...overtimeRecords, newOvertimeRecord]);
    toast.success('Overtime record added successfully');
    setShowAddOvertime(false);
  };

  const handleApproveOvertime = (recordId: string) => {
    setOvertimeRecords(prev => 
      prev.map(record => 
        record.id === recordId 
          ? { ...record, status: 'approved', approvedAt: new Date() }
          : record
      )
    );
    toast.success('Overtime record approved');
  };

  const handleRejectOvertime = (recordId: string) => {
    setOvertimeRecords(prev => 
      prev.map(record => 
        record.id === recordId 
          ? { ...record, status: 'rejected', rejectedAt: new Date() }
          : record
      )
    );
    toast.success('Overtime record rejected');
  };

  const handleDeleteOvertime = (recordId: string) => {
    setOvertimeRecords(prev => prev.filter(record => record.id !== recordId));
    toast.success('Overtime record deleted');
  };

  const filteredRecords = overtimeRecords.filter(record => {
    const employee = employees.find(emp => emp.id === record.employeeId);
    const matchesSearch = employee?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         record.reason.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
    
    let matchesDate = true;
    if (dateFilter !== 'all') {
      const recordDate = new Date(record.date);
      const now = new Date();
      const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      
      switch (dateFilter) {
        case 'today':
          matchesDate = recordDate.toDateString() === new Date().toDateString();
          break;
        case 'week':
          matchesDate = recordDate >= startOfWeek;
          break;
        case 'month':
          matchesDate = recordDate >= startOfMonth;
          break;
      }
    }
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      approved: { color: 'bg-green-100 text-green-800', icon: TrendingUp },
      rejected: { color: 'bg-red-100 text-red-800', icon: AlertCircle }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    const Icon = config.icon;
    
    return (
      <Badge className={`${config.color} flex items-center gap-1`}>
        <Icon className="h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const calculateOvertimePay = (hours: number, hourlyRate: number, multiplier: number = 1.5) => {
    return hours * hourlyRate * multiplier;
  };

  const totalOvertimeHours = overtimeRecords
    .filter(record => record.status === 'approved')
    .reduce((sum, record) => sum + record.hours, 0);

  const totalOvertimePay = overtimeRecords
    .filter(record => record.status === 'approved')
    .reduce((sum, record) => {
      const employee = employees.find(emp => emp.id === record.employeeId);
      const hourlyRate = (employee?.salary || 0) / (40 * 52); // Assuming 40 hours/week, 52 weeks/year
      return sum + calculateOvertimePay(record.hours, hourlyRate, record.multiplier);
    }, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Overtime Tracking</h2>
          <p className="text-muted-foreground">Track and manage employee overtime hours and compensation</p>
        </div>
        <Dialog open={showAddOvertime} onOpenChange={setShowAddOvertime}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Overtime
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Overtime Record</DialogTitle>
              <DialogDescription>
                Record overtime hours for an employee
              </DialogDescription>
            </DialogHeader>
            <AddOvertimeForm 
              employees={employees}
              onSubmit={handleAddOvertime}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Records</p>
                <p className="text-2xl font-bold">{overtimeRecords.length}</p>
              </div>
              <Clock className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Hours</p>
                <p className="text-2xl font-bold text-blue-600">{totalOvertimeHours.toFixed(1)}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Pay</p>
                <p className="text-2xl font-bold text-green-600">${totalOvertimePay.toFixed(2)}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {overtimeRecords.filter(r => r.status === 'pending').length}
                </p>
              </div>
              <AlertCircle className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search records..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Date Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Overtime Records Table */}
      <Card>
        <CardHeader>
          <CardTitle>Overtime Records</CardTitle>
          <CardDescription>
            Track and manage employee overtime hours
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Hours</TableHead>
                  <TableHead>Rate</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => {
                  const employee = employees.find(emp => emp.id === record.employeeId);
                  const hourlyRate = (employee?.salary || 0) / (40 * 52);
                  const amount = calculateOvertimePay(record.hours, hourlyRate, record.multiplier);
                  
                  return (
                    <TableRow key={record.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                            {employee?.name.charAt(0).toUpperCase()}
                          </div>
                          {employee?.name}
                        </div>
                      </TableCell>
                      <TableCell>{new Date(record.date).toLocaleDateString()}</TableCell>
                      <TableCell className="font-medium">{record.hours}h</TableCell>
                      <TableCell>${hourlyRate.toFixed(2)}/h</TableCell>
                      <TableCell className="font-medium text-green-600">${amount.toFixed(2)}</TableCell>
                      <TableCell>{getStatusBadge(record.status)}</TableCell>
                      <TableCell className="max-w-xs truncate">{record.reason}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedRecord(record)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {record.status === 'pending' && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleApproveOvertime(record.id)}
                                className="text-green-600 hover:text-green-700"
                              >
                                <TrendingUp className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRejectOvertime(record.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <AlertCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteOvertime(record.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Overtime Record Details Modal */}
      {selectedRecord && (
        <Dialog open={!!selectedRecord} onOpenChange={() => setSelectedRecord(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Overtime Record Details</DialogTitle>
            </DialogHeader>
            <OvertimeRecordDetails 
              record={selectedRecord}
              employee={employees.find(emp => emp.id === selectedRecord.employeeId)}
              onApprove={() => {
                handleApproveOvertime(selectedRecord.id);
                setSelectedRecord(null);
              }}
              onReject={() => {
                handleRejectOvertime(selectedRecord.id);
                setSelectedRecord(null);
              }}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

// Add Overtime Form Component
const AddOvertimeForm: React.FC<{ 
  employees: Employee[], 
  onSubmit: (record: Omit<OvertimeRecord, 'id' | 'createdAt' | 'status'>) => void 
}> = ({ employees, onSubmit }) => {
  const [formData, setFormData] = useState({
    employeeId: '',
    date: '',
    hours: 0,
    multiplier: 1.5,
    reason: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      date: new Date(formData.date)
    });
    setFormData({
      employeeId: '',
      date: '',
      hours: 0,
      multiplier: 1.5,
      reason: ''
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm font-medium">Employee</label>
        <Select value={formData.employeeId} onValueChange={(value) => setFormData({ ...formData, employeeId: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select employee" />
          </SelectTrigger>
          <SelectContent>
            {employees.map(employee => (
              <SelectItem key={employee.id} value={employee.id}>{employee.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Date</label>
          <Input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium">Hours</label>
          <Input
            type="number"
            step="0.5"
            min="0"
            value={formData.hours}
            onChange={(e) => setFormData({ ...formData, hours: parseFloat(e.target.value) || 0 })}
            required
          />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium">Multiplier</label>
        <Select value={formData.multiplier.toString()} onValueChange={(value) => setFormData({ ...formData, multiplier: parseFloat(value) })}>
          <SelectTrigger>
            <SelectValue placeholder="Select multiplier" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1.0">1.0x (Regular)</SelectItem>
            <SelectItem value="1.5">1.5x (Time and a half)</SelectItem>
            <SelectItem value="2.0">2.0x (Double time)</SelectItem>
            <SelectItem value="2.5">2.5x (Holiday)</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="text-sm font-medium">Reason</label>
        <Input
          value={formData.reason}
          onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
          placeholder="Reason for overtime"
          required
        />
      </div>
      <Button type="submit" className="w-full">Add Overtime Record</Button>
    </form>
  );
};

// Overtime Record Details Component
const OvertimeRecordDetails: React.FC<{
  record: OvertimeRecord;
  employee?: Employee;
  onApprove: () => void;
  onReject: () => void;
}> = ({ record, employee, onApprove, onReject }) => {
  const hourlyRate = (employee?.salary || 0) / (40 * 52);
  const amount = record.hours * hourlyRate * record.multiplier;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-muted-foreground">Employee</label>
          <p className="text-lg font-semibold">{employee?.name}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Date</label>
          <p className="text-lg">{new Date(record.date).toLocaleDateString()}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Hours</label>
          <p className="text-lg font-semibold">{record.hours}h</p>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Multiplier</label>
          <p className="text-lg">{record.multiplier}x</p>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Hourly Rate</label>
          <p className="text-lg">${hourlyRate.toFixed(2)}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Total Amount</label>
          <p className="text-lg font-semibold text-green-600">${amount.toFixed(2)}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Status</label>
          <Badge className={
            record.status === 'approved' ? 'bg-green-100 text-green-800' :
            record.status === 'rejected' ? 'bg-red-100 text-red-800' :
            'bg-yellow-100 text-yellow-800'
          }>
            {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
          </Badge>
        </div>
      </div>
      <div>
        <label className="text-sm font-medium text-muted-foreground">Reason</label>
        <p className="text-lg">{record.reason}</p>
      </div>
      {record.status === 'pending' && (
        <div className="flex gap-2 pt-4">
          <Button onClick={onApprove} className="flex-1">
            <TrendingUp className="h-4 w-4 mr-2" />
            Approve
          </Button>
          <Button onClick={onReject} variant="destructive" className="flex-1">
            <AlertCircle className="h-4 w-4 mr-2" />
            Reject
          </Button>
        </div>
      )}
    </div>
  );
};

export default OvertimeTracking;
