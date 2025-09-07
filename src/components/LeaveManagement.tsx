'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Clock, 
  User, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Plus,
  Filter,
  Download,
  Eye,
  Edit,
  Trash2,
  Search
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { LeaveRequest, LeaveType, Employee } from '@/types';
import toast from 'react-hot-toast';

interface LeaveManagementProps {
  employees: Employee[];
  onUpdateEmployee: (employee: Employee) => void;
}

const LeaveManagement: React.FC<LeaveManagementProps> = ({ employees, onUpdateEmployee }) => {
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [showAddLeaveType, setShowAddLeaveType] = useState(false);
  const [showAddLeaveRequest, setShowAddLeaveRequest] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Initialize leave types
  useEffect(() => {
    const defaultLeaveTypes: LeaveType[] = [
      {
        id: '1',
        name: 'Annual Leave',
        maxDays: 21,
        isPaid: true,
        requiresApproval: true,
        color: '#3B82F6',
        description: 'Annual vacation leave'
      },
      {
        id: '2',
        name: 'Sick Leave',
        maxDays: 10,
        isPaid: true,
        requiresApproval: false,
        color: '#EF4444',
        description: 'Medical leave for illness'
      },
      {
        id: '3',
        name: 'Personal Leave',
        maxDays: 5,
        isPaid: false,
        requiresApproval: true,
        color: '#8B5CF6',
        description: 'Personal time off'
      },
      {
        id: '4',
        name: 'Maternity Leave',
        maxDays: 90,
        isPaid: true,
        requiresApproval: true,
        color: '#10B981',
        description: 'Maternity leave'
      },
      {
        id: '5',
        name: 'Emergency Leave',
        maxDays: 3,
        isPaid: true,
        requiresApproval: false,
        color: '#F59E0B',
        description: 'Emergency situations'
      }
    ];
    setLeaveTypes(defaultLeaveTypes);
  }, []);

  // Load leave requests from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('leaveRequests');
    if (saved) {
      setLeaveRequests(JSON.parse(saved));
    }
  }, []);

  // Save leave requests to localStorage
  useEffect(() => {
    localStorage.setItem('leaveRequests', JSON.stringify(leaveRequests));
  }, [leaveRequests]);

  const handleAddLeaveType = (leaveType: Omit<LeaveType, 'id'>) => {
    const newLeaveType: LeaveType = {
      ...leaveType,
      id: Date.now().toString()
    };
    setLeaveTypes([...leaveTypes, newLeaveType]);
    toast.success('Leave type added successfully');
    setShowAddLeaveType(false);
  };

  const handleAddLeaveRequest = (leaveRequest: Omit<LeaveRequest, 'id' | 'createdAt' | 'status'>) => {
    const newLeaveRequest: LeaveRequest = {
      ...leaveRequest,
      id: Date.now().toString(),
      createdAt: new Date(),
      status: leaveTypes.find(lt => lt.id === leaveRequest.leaveTypeId)?.requiresApproval ? 'pending' : 'approved'
    };
    setLeaveRequests([...leaveRequests, newLeaveRequest]);
    toast.success('Leave request submitted successfully');
    setShowAddLeaveRequest(false);
  };

  const handleApproveLeave = (requestId: string) => {
    setLeaveRequests(prev => 
      prev.map(req => 
        req.id === requestId 
          ? { ...req, status: 'approved', approvedAt: new Date() }
          : req
      )
    );
    toast.success('Leave request approved');
  };

  const handleRejectLeave = (requestId: string) => {
    setLeaveRequests(prev => 
      prev.map(req => 
        req.id === requestId 
          ? { ...req, status: 'rejected', rejectedAt: new Date() }
          : req
      )
    );
    toast.success('Leave request rejected');
  };

  const handleDeleteLeaveRequest = (requestId: string) => {
    setLeaveRequests(prev => prev.filter(req => req.id !== requestId));
    toast.success('Leave request deleted');
  };

  const filteredRequests = leaveRequests.filter(request => {
    const employee = employees.find(emp => emp.id === request.employeeId);
    const matchesSearch = employee?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         request.reason.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    const matchesType = typeFilter === 'all' || request.leaveTypeId === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
      approved: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
      rejected: { color: 'bg-red-100 text-red-800', icon: XCircle }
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

  const getLeaveTypeColor = (leaveTypeId: string) => {
    const leaveType = leaveTypes.find(lt => lt.id === leaveTypeId);
    return leaveType?.color || '#6B7280';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Leave Management</h2>
          <p className="text-muted-foreground">Manage leave types and employee leave requests</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showAddLeaveType} onOpenChange={setShowAddLeaveType}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add Leave Type
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Leave Type</DialogTitle>
                <DialogDescription>
                  Create a new leave type for your organization
                </DialogDescription>
              </DialogHeader>
              <AddLeaveTypeForm onSubmit={handleAddLeaveType} />
            </DialogContent>
          </Dialog>
          
          <Dialog open={showAddLeaveRequest} onOpenChange={setShowAddLeaveRequest}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Request Leave
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request Leave</DialogTitle>
                <DialogDescription>
                  Submit a new leave request
                </DialogDescription>
              </DialogHeader>
              <AddLeaveRequestForm 
                employees={employees}
                leaveTypes={leaveTypes}
                onSubmit={handleAddLeaveRequest}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Requests</p>
                <p className="text-2xl font-bold">{leaveRequests.length}</p>
              </div>
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">
                  {leaveRequests.filter(r => r.status === 'pending').length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Approved</p>
                <p className="text-2xl font-bold text-green-600">
                  {leaveRequests.filter(r => r.status === 'approved').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Rejected</p>
                <p className="text-2xl font-bold text-red-600">
                  {leaveRequests.filter(r => r.status === 'rejected').length}
                </p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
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
                  placeholder="Search requests..."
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
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Leave Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {leaveTypes.map(type => (
                  <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Leave Requests Table */}
      <Card>
        <CardHeader>
          <CardTitle>Leave Requests</CardTitle>
          <CardDescription>
            Manage and track employee leave requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Leave Type</TableHead>
                  <TableHead>Start Date</TableHead>
                  <TableHead>End Date</TableHead>
                  <TableHead>Days</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequests.map((request) => {
                  const employee = employees.find(emp => emp.id === request.employeeId);
                  const leaveType = leaveTypes.find(lt => lt.id === request.leaveTypeId);
                  const days = Math.ceil((request.endDate.getTime() - request.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
                  
                  return (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                            style={{ backgroundColor: getLeaveTypeColor(request.leaveTypeId) }}
                          >
                            {employee?.name.charAt(0).toUpperCase()}
                          </div>
                          {employee?.name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline"
                          style={{ 
                            borderColor: getLeaveTypeColor(request.leaveTypeId),
                            color: getLeaveTypeColor(request.leaveTypeId)
                          }}
                        >
                          {leaveType?.name}
                        </Badge>
                      </TableCell>
                      <TableCell>{request.startDate.toLocaleDateString()}</TableCell>
                      <TableCell>{request.endDate.toLocaleDateString()}</TableCell>
                      <TableCell>{days}</TableCell>
                      <TableCell>{getStatusBadge(request.status)}</TableCell>
                      <TableCell className="max-w-xs truncate">{request.reason}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedRequest(request)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {request.status === 'pending' && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleApproveLeave(request.id)}
                                className="text-green-600 hover:text-green-700"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRejectLeave(request.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <XCircle className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteLeaveRequest(request.id)}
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

      {/* Leave Types Management */}
      <Card>
        <CardHeader>
          <CardTitle>Leave Types</CardTitle>
          <CardDescription>
            Configure available leave types for your organization
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {leaveTypes.map((leaveType) => (
              <Card key={leaveType.id} className="relative">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: leaveType.color }}
                    />
                    <Badge variant={leaveType.isPaid ? "default" : "secondary"}>
                      {leaveType.isPaid ? 'Paid' : 'Unpaid'}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-lg">{leaveType.name}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{leaveType.description}</p>
                  <div className="space-y-1 text-sm">
                    <p><strong>Max Days:</strong> {leaveType.maxDays}</p>
                    <p><strong>Requires Approval:</strong> {leaveType.requiresApproval ? 'Yes' : 'No'}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Leave Request Details Modal */}
      {selectedRequest && (
        <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Leave Request Details</DialogTitle>
            </DialogHeader>
            <LeaveRequestDetails 
              request={selectedRequest}
              employee={employees.find(emp => emp.id === selectedRequest.employeeId)}
              leaveType={leaveTypes.find(lt => lt.id === selectedRequest.leaveTypeId)}
              onApprove={() => {
                handleApproveLeave(selectedRequest.id);
                setSelectedRequest(null);
              }}
              onReject={() => {
                handleRejectLeave(selectedRequest.id);
                setSelectedRequest(null);
              }}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

// Add Leave Type Form Component
const AddLeaveTypeForm: React.FC<{ onSubmit: (leaveType: Omit<LeaveType, 'id'>) => void }> = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    maxDays: 0,
    isPaid: true,
    requiresApproval: true,
    color: '#3B82F6',
    description: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({
      name: '',
      maxDays: 0,
      isPaid: true,
      requiresApproval: true,
      color: '#3B82F6',
      description: ''
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="text-sm font-medium">Name</label>
        <Input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Leave type name"
          required
        />
      </div>
      <div>
        <label className="text-sm font-medium">Description</label>
        <Input
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Leave type description"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Max Days</label>
          <Input
            type="number"
            value={formData.maxDays}
            onChange={(e) => setFormData({ ...formData, maxDays: parseInt(e.target.value) || 0 })}
            min="0"
            required
          />
        </div>
        <div>
          <label className="text-sm font-medium">Color</label>
          <Input
            type="color"
            value={formData.color}
            onChange={(e) => setFormData({ ...formData, color: e.target.value })}
          />
        </div>
      </div>
      <div className="flex items-center space-x-4">
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={formData.isPaid}
            onChange={(e) => setFormData({ ...formData, isPaid: e.target.checked })}
          />
          <span className="text-sm">Paid Leave</span>
        </label>
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={formData.requiresApproval}
            onChange={(e) => setFormData({ ...formData, requiresApproval: e.target.checked })}
          />
          <span className="text-sm">Requires Approval</span>
        </label>
      </div>
      <Button type="submit" className="w-full">Add Leave Type</Button>
    </form>
  );
};

// Add Leave Request Form Component
const AddLeaveRequestForm: React.FC<{ 
  employees: Employee[], 
  leaveTypes: LeaveType[], 
  onSubmit: (request: Omit<LeaveRequest, 'id' | 'createdAt' | 'status'>) => void 
}> = ({ employees, leaveTypes, onSubmit }) => {
  const [formData, setFormData] = useState({
    employeeId: '',
    leaveTypeId: '',
    startDate: '',
    endDate: '',
    reason: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      startDate: new Date(formData.startDate),
      endDate: new Date(formData.endDate)
    });
    setFormData({
      employeeId: '',
      leaveTypeId: '',
      startDate: '',
      endDate: '',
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
      <div>
        <label className="text-sm font-medium">Leave Type</label>
        <Select value={formData.leaveTypeId} onValueChange={(value) => setFormData({ ...formData, leaveTypeId: value })}>
          <SelectTrigger>
            <SelectValue placeholder="Select leave type" />
          </SelectTrigger>
          <SelectContent>
            {leaveTypes.map(leaveType => (
              <SelectItem key={leaveType.id} value={leaveType.id}>{leaveType.name}</SelectItem>
            ))}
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
      <Button type="submit" className="w-full">Submit Request</Button>
    </form>
  );
};

// Leave Request Details Component
const LeaveRequestDetails: React.FC<{
  request: LeaveRequest;
  employee?: Employee;
  leaveType?: LeaveType;
  onApprove: () => void;
  onReject: () => void;
}> = ({ request, employee, leaveType, onApprove, onReject }) => {
  const days = Math.ceil((request.endDate.getTime() - request.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-muted-foreground">Employee</label>
          <p className="text-lg font-semibold">{employee?.name}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Leave Type</label>
          <p className="text-lg font-semibold">{leaveType?.name}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Start Date</label>
          <p className="text-lg">{request.startDate.toLocaleDateString()}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">End Date</label>
          <p className="text-lg">{request.endDate.toLocaleDateString()}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Duration</label>
          <p className="text-lg">{days} days</p>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Status</label>
          <Badge className={
            request.status === 'approved' ? 'bg-green-100 text-green-800' :
            request.status === 'rejected' ? 'bg-red-100 text-red-800' :
            'bg-yellow-100 text-yellow-800'
          }>
            {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
          </Badge>
        </div>
      </div>
      <div>
        <label className="text-sm font-medium text-muted-foreground">Reason</label>
        <p className="text-lg">{request.reason}</p>
      </div>
      {request.status === 'pending' && (
        <div className="flex gap-2 pt-4">
          <Button onClick={onApprove} className="flex-1">
            <CheckCircle className="h-4 w-4 mr-2" />
            Approve
          </Button>
          <Button onClick={onReject} variant="destructive" className="flex-1">
            <XCircle className="h-4 w-4 mr-2" />
            Reject
          </Button>
        </div>
      )}
    </div>
  );
};

export default LeaveManagement;
