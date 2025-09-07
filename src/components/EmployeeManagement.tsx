'use client';

import React, { useState } from 'react';
import { Plus, Edit, Trash2, Fingerprint, Users, Mail, Building, User, Phone, MapPin, Calendar, DollarSign, UserCheck, Search, Filter, MoreVertical, Eye, UserX } from 'lucide-react';
import { Employee } from '@/types';
import { FingerprintScanner } from '@/utils/fingerprint';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

interface EmployeeManagementProps {
  employees: Employee[];
  onEmployeesChange: (employees: Employee[]) => void;
}

export default function EmployeeManagement({ employees, onEmployeesChange }: EmployeeManagementProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    employeeId: '',
    department: '',
    position: '',
    phone: '',
    address: '',
    salary: '',
    managerId: '',
  });

  const fingerprintScanner = FingerprintScanner.getInstance();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingEmployee) {
      // Update existing employee
      const updatedEmployees = employees.map(emp =>
        emp.id === editingEmployee.id
          ? { 
              ...emp, 
              ...formData,
              salary: formData.salary ? parseFloat(formData.salary) : undefined,
              hireDate: emp.hireDate, // Keep original hire date
              totalWorkDays: emp.totalWorkDays,
              totalPresentDays: emp.totalPresentDays,
              attendanceRate: emp.attendanceRate,
            }
          : emp
      );
      onEmployeesChange(updatedEmployees);
      toast.success('Employee updated successfully!');
    } else {
      // Add new employee
      const newEmployee: Employee = {
        id: `emp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: formData.name,
        email: formData.email,
        employeeId: formData.employeeId,
        department: formData.department,
        position: formData.position,
        phone: formData.phone || undefined,
        address: formData.address || undefined,
        salary: formData.salary ? parseFloat(formData.salary) : undefined,
        managerId: formData.managerId === "none" ? undefined : formData.managerId || undefined,
        hireDate: new Date(),
        createdAt: new Date(),
        isActive: true,
        totalWorkDays: 0,
        totalPresentDays: 0,
        attendanceRate: 0,
        branchId: 'default-branch',
        role: {
          id: 'employee-role',
          name: 'Employee',
          permissions: [],
          level: 1
        },
      };
      onEmployeesChange([...employees, newEmployee]);
      toast.success('Employee added successfully!');
    }

    // Reset form
    setFormData({
      name: '',
      email: '',
      employeeId: '',
      department: '',
      position: '',
      phone: '',
      address: '',
      salary: '',
      managerId: 'none',
    });
    setEditingEmployee(null);
    setIsModalOpen(false);
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormData({
      name: employee.name,
      email: employee.email,
      employeeId: employee.employeeId,
      department: employee.department,
      position: employee.position,
      phone: employee.phone || '',
      address: employee.address || '',
      salary: employee.salary?.toString() || '',
      managerId: employee.managerId || 'none',
    });
    setIsModalOpen(true);
  };

  const handleDelete = (employeeId: string) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      const updatedEmployees = employees.filter(emp => emp.id !== employeeId);
      onEmployeesChange(updatedEmployees);
      
      // Also remove fingerprint registration if exists
      fingerprintScanner.removeFingerprint(employeeId);
      toast.success('Employee deleted successfully!');
    }
  };

  const handleToggleActive = (employeeId: string) => {
    const updatedEmployees = employees.map(emp =>
      emp.id === employeeId
        ? { ...emp, isActive: !emp.isActive }
        : emp
    );
    onEmployeesChange(updatedEmployees);
    const employee = employees.find(emp => emp.id === employeeId);
    toast.success(`Employee ${employee?.isActive ? 'deactivated' : 'activated'} successfully!`);
  };

  const openModal = () => {
    setEditingEmployee(null);
    setFormData({
      name: '',
      email: '',
      employeeId: '',
      department: '',
      position: '',
      phone: '',
      address: '',
      salary: '',
      managerId: 'none',
    });
    setIsModalOpen(true);
  };

  // Filter employees based on search and filters
  const filteredEmployees = employees.filter(employee => {
    const matchesSearch = employee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         employee.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         employee.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         employee.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         employee.position.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDepartment = departmentFilter === 'all' || employee.department === departmentFilter;
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && employee.isActive) ||
                         (statusFilter === 'inactive' && !employee.isActive);
    
    return matchesSearch && matchesDepartment && matchesStatus;
  });

  // Get unique departments for filter
  const departments = [...new Set(employees.map(emp => emp.department))];

  // Get managers for dropdown
  const managers = employees.filter(emp => emp.position.toLowerCase().includes('manager') || emp.position.toLowerCase().includes('lead'));

  return (
    <div className="w-full h-full space-y-4 sm:space-y-6">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Employee Management</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Manage your team members and their information
          </p>
        </div>
        <Button onClick={openModal} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Add Employee
        </Button>
      </motion.div>

      {/* Stats Cards */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6"
      >
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center">
              <Users className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              <div className="ml-2 sm:ml-3">
                <p className="text-xs sm:text-sm text-muted-foreground">Total</p>
                <p className="text-lg sm:text-xl font-semibold text-foreground">{employees.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center">
              <UserCheck className="h-4 w-4 sm:h-5 sm:w-5 text-green-500" />
              <div className="ml-2 sm:ml-3">
                <p className="text-xs sm:text-sm text-muted-foreground">Active</p>
                <p className="text-lg sm:text-xl font-semibold text-foreground">{employees.filter(emp => emp.isActive).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center">
              <UserX className="h-4 w-4 sm:h-5 sm:w-5 text-red-500" />
              <div className="ml-2 sm:ml-3">
                <p className="text-xs sm:text-sm text-muted-foreground">Inactive</p>
                <p className="text-lg sm:text-xl font-semibold text-foreground">{employees.filter(emp => !emp.isActive).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center">
              <Fingerprint className="h-4 w-4 sm:h-5 sm:w-5 text-blue-500" />
              <div className="ml-2 sm:ml-3">
                <p className="text-xs sm:text-sm text-muted-foreground">Registered</p>
                <p className="text-lg sm:text-xl font-semibold text-foreground">
                  {employees.filter(emp => fingerprintScanner.hasRegisteredFingerprint(emp.id)).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Search and Filters */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search employees..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {departments.map(dept => (
                <SelectItem key={dept} value={dept}>{dept}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </motion.div>

      {/* Employee Table */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="w-full"
      >
        <Card>
          <CardHeader>
            <CardTitle>Employees ({filteredEmployees.length})</CardTitle>
            <CardDescription>
              Manage your team members and their information
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[300px]">Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>Fingerprint</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence>
                    {filteredEmployees.map((employee, index) => (
                      <motion.tr
                        key={employee.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.05 }}
                        className={!employee.isActive ? 'opacity-50' : ''}
                      >
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
                              <User className="h-5 w-5 text-muted-foreground" />
                            </div>
                            <div>
                              <div className="font-medium">{employee.name}</div>
                              <div className="text-sm text-muted-foreground">{employee.employeeId}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Building className="h-4 w-4 text-muted-foreground" />
                            <span>{employee.department}</span>
                          </div>
                        </TableCell>
                        <TableCell>{employee.position}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Fingerprint className={`h-4 w-4 ${
                              fingerprintScanner.hasRegisteredFingerprint(employee.id)
                                ? 'text-green-500'
                                : 'text-muted-foreground'
                            }`} />
                            <Badge variant={fingerprintScanner.hasRegisteredFingerprint(employee.id) ? "default" : "secondary"}>
                              {fingerprintScanner.hasRegisteredFingerprint(employee.id) ? 'Registered' : 'Not Registered'}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={employee.isActive ? "default" : "destructive"}>
                            {employee.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(employee)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleToggleActive(employee.id)}
                              className={employee.isActive ? 'text-yellow-600 hover:text-yellow-700' : 'text-green-600 hover:text-green-700'}
                            >
                              {employee.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(employee.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Add/Edit Employee Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <User className="h-5 w-5" />
              <span>{editingEmployee ? 'Edit Employee' : 'Add New Employee'}</span>
            </DialogTitle>
            <DialogDescription>
              {editingEmployee ? 'Update employee information' : 'Add a new team member to your organization'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-foreground flex items-center space-x-2">
                  <User className="h-4 w-4" />
                  <span>Basic Information</span>
                </h3>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Full Name *</label>
                  <Input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter full name"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Email *</label>
                  <Input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="Enter email address"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Employee ID *</label>
                  <Input
                    type="text"
                    required
                    value={formData.employeeId}
                    onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                    placeholder="Enter employee ID"
                  />
                </div>
              </div>

              {/* Work Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-foreground flex items-center space-x-2">
                  <Building className="h-4 w-4" />
                  <span>Work Information</span>
                </h3>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Department *</label>
                  <Input
                    type="text"
                    required
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    placeholder="Enter department"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Position *</label>
                  <Input
                    type="text"
                    required
                    value={formData.position}
                    onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                    placeholder="Enter position"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Manager</label>
                  <Select value={formData.managerId} onValueChange={(value: string) => setFormData({ ...formData, managerId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select manager" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Manager</SelectItem>
                      {managers.map(manager => (
                        <SelectItem key={manager.id} value={manager.id}>{manager.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-foreground flex items-center space-x-2">
                <Phone className="h-4 w-4" />
                <span>Additional Information</span>
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Phone Number</label>
                  <Input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Enter phone number"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Salary</label>
                  <Input
                    type="number"
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    placeholder="Enter salary"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Address</label>
                <Input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Enter address"
                />
              </div>
            </div>

            <DialogFooter className="flex flex-col sm:flex-row gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button type="submit" className="w-full sm:w-auto">
                {editingEmployee ? 'Update Employee' : 'Add Employee'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
