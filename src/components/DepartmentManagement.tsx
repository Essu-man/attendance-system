'use client';

import React, { useState } from 'react';
import { Plus, Edit, Trash2, Building, Users, MapPin, Phone, Mail, DollarSign, Calendar, Search, Filter } from 'lucide-react';
import { Department, Branch, Employee } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';

interface DepartmentManagementProps {
  departments: Department[];
  branches: Branch[];
  employees: Employee[];
  onDepartmentsChange: (departments: Department[]) => void;
  onBranchesChange: (branches: Branch[]) => void;
}

export default function DepartmentManagement({ 
  departments, 
  branches, 
  employees, 
  onDepartmentsChange, 
  onBranchesChange 
}: DepartmentManagementProps) {
  const [activeTab, setActiveTab] = useState<'departments' | 'branches'>('departments');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Department | Branch | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    managerId: '',
    branchId: '',
    color: '#3b82f6',
    budget: '',
    // Branch specific fields
    address: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    phone: '',
    email: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (activeTab === 'departments') {
      if (editingItem) {
        // Update existing department
        const updatedDepartments = departments.map(dept =>
          dept.id === editingItem.id
            ? { 
                ...dept, 
                ...formData,
                budget: formData.budget ? parseFloat(formData.budget) : undefined,
              }
            : dept
        );
        onDepartmentsChange(updatedDepartments);
        toast.success('Department updated successfully!');
      } else {
        // Add new department
        const newDepartment: Department = {
          id: `dept_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name: formData.name,
          description: formData.description || undefined,
          managerId: formData.managerId || undefined,
          branchId: formData.branchId,
          employeeCount: 0,
          color: formData.color,
          budget: formData.budget ? parseFloat(formData.budget) : undefined,
          isActive: true,
          createdAt: new Date(),
        };
        onDepartmentsChange([...departments, newDepartment]);
        toast.success('Department added successfully!');
      }
    } else {
      if (editingItem) {
        // Update existing branch
        const updatedBranches = branches.map(branch =>
          branch.id === editingItem.id
            ? { 
                ...branch, 
                ...formData,
                employeeCount: branch.employeeCount, // Keep existing count
              }
            : branch
        );
        onBranchesChange(updatedBranches);
        toast.success('Branch updated successfully!');
      } else {
        // Add new branch
        const newBranch: Branch = {
          id: `branch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          name: formData.name,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          country: formData.country,
          postalCode: formData.postalCode,
          phone: formData.phone,
          email: formData.email,
          managerId: formData.managerId || undefined,
          isActive: true,
          createdAt: new Date(),
          employeeCount: 0,
        };
        onBranchesChange([...branches, newBranch]);
        toast.success('Branch added successfully!');
      }
    }

    // Reset form
    setFormData({
      name: '',
      description: '',
      managerId: '',
      branchId: '',
      color: '#3b82f6',
      budget: '',
      address: '',
      city: '',
      state: '',
      country: '',
      postalCode: '',
      phone: '',
      email: '',
    });
    setEditingItem(null);
    setIsModalOpen(false);
  };

  const handleEdit = (item: Department | Branch) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: 'description' in item ? item.description || '' : '',
      managerId: item.managerId || '',
      branchId: 'branchId' in item ? item.branchId : '',
      color: 'color' in item ? item.color : '#3b82f6',
      budget: 'budget' in item ? item.budget?.toString() || '' : '',
      address: 'address' in item ? item.address : '',
      city: 'city' in item ? item.city : '',
      state: 'state' in item ? item.state : '',
      country: 'country' in item ? item.country : '',
      postalCode: 'postalCode' in item ? item.postalCode : '',
      phone: 'phone' in item ? item.phone : '',
      email: 'email' in item ? item.email : '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = (item: Department | Branch) => {
    if (window.confirm(`Are you sure you want to delete this ${activeTab === 'departments' ? 'department' : 'branch'}?`)) {
      if (activeTab === 'departments') {
        onDepartmentsChange(departments.filter(dept => dept.id !== item.id));
        toast.success('Department deleted successfully!');
      } else {
        onBranchesChange(branches.filter(branch => branch.id !== item.id));
        toast.success('Branch deleted successfully!');
      }
    }
  };

  const openModal = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      description: '',
      managerId: '',
      branchId: '',
      color: '#3b82f6',
      budget: '',
      address: '',
      city: '',
      state: '',
      country: '',
      postalCode: '',
      phone: '',
      email: '',
    });
    setIsModalOpen(true);
  };

  // Filter items based on search
  const filteredItems = activeTab === 'departments' 
    ? departments.filter(dept => 
        dept.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        dept.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : branches.filter(branch =>
        branch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        branch.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        branch.address.toLowerCase().includes(searchQuery.toLowerCase())
      );

  // Get managers for dropdown
  const managers = employees.filter(emp => 
    emp.position.toLowerCase().includes('manager') || 
    emp.position.toLowerCase().includes('lead') ||
    emp.position.toLowerCase().includes('director')
  );

  return (
    <div className="w-full h-full space-y-4 sm:space-y-6">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Organization Management</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Manage departments and branches
          </p>
        </div>
        <Button onClick={openModal} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Add {activeTab === 'departments' ? 'Department' : 'Branch'}
        </Button>
      </motion.div>

      {/* Tabs */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex space-x-1 bg-muted p-1 rounded-lg w-fit"
      >
        <Button
          variant={activeTab === 'departments' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('departments')}
          className="flex items-center space-x-2"
        >
          <Building className="h-4 w-4" />
          <span>Departments ({departments.length})</span>
        </Button>
        <Button
          variant={activeTab === 'branches' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('branches')}
          className="flex items-center space-x-2"
        >
          <MapPin className="h-4 w-4" />
          <span>Branches ({branches.length})</span>
        </Button>
      </motion.div>

      {/* Stats Cards */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6"
      >
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center">
              <Building className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
              <div className="ml-2 sm:ml-3">
                <p className="text-xs sm:text-sm text-muted-foreground">Total Departments</p>
                <p className="text-lg sm:text-xl font-semibold text-foreground">{departments.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center">
              <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-green-500" />
              <div className="ml-2 sm:ml-3">
                <p className="text-xs sm:text-sm text-muted-foreground">Total Branches</p>
                <p className="text-lg sm:text-xl font-semibold text-foreground">{branches.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center">
              <Users className="h-4 w-4 sm:h-5 sm:w-5 text-blue-500" />
              <div className="ml-2 sm:ml-3">
                <p className="text-xs sm:text-sm text-muted-foreground">Total Employees</p>
                <p className="text-lg sm:text-xl font-semibold text-foreground">{employees.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center">
              <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-purple-500" />
              <div className="ml-2 sm:ml-3">
                <p className="text-xs sm:text-sm text-muted-foreground">Total Budget</p>
                <p className="text-lg sm:text-xl font-semibold text-foreground">
                  ${departments.reduce((sum, dept) => sum + (dept.budget || 0), 0).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Search */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex flex-col sm:flex-row gap-4"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder={`Search ${activeTab}...`}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </motion.div>

      {/* Items Table */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="w-full"
      >
        <Card>
          <CardHeader>
            <CardTitle>
              {activeTab === 'departments' ? 'Departments' : 'Branches'} ({filteredItems.length})
            </CardTitle>
            <CardDescription>
              Manage your organization structure
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[300px]">Name</TableHead>
                    {activeTab === 'departments' ? (
                      <>
                        <TableHead>Branch</TableHead>
                        <TableHead>Manager</TableHead>
                        <TableHead>Budget</TableHead>
                        <TableHead>Employees</TableHead>
                      </>
                    ) : (
                      <>
                        <TableHead>Location</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Manager</TableHead>
                        <TableHead>Employees</TableHead>
                      </>
                    )}
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence>
                    {filteredItems.map((item, index) => (
                      <motion.tr
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div 
                              className="h-10 w-10 rounded-full flex items-center justify-center text-white font-semibold"
                              style={{ backgroundColor: 'color' in item ? item.color : '#3b82f6' }}
                            >
                              {item.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-medium">{item.name}</div>
                              {'description' in item && item.description && (
                                <div className="text-sm text-muted-foreground">{item.description}</div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        {activeTab === 'departments' ? (
                          <>
                            <TableCell>
                              {branches.find(b => b.id === (item as Department).branchId)?.name || 'N/A'}
                            </TableCell>
                            <TableCell>
                              {item.managerId ? 
                                employees.find(emp => emp.id === item.managerId)?.name || 'N/A' : 
                                'No Manager'
                              }
                            </TableCell>
                            <TableCell>
                              {'budget' in item && item.budget ? 
                                `$${item.budget.toLocaleString()}` : 
                                'No Budget'
                              }
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">
                                {(item as Department).employeeCount} employees
                              </Badge>
                            </TableCell>
                          </>
                        ) : (
                          <>
                            <TableCell>
                              <div className="text-sm">
                                <div>{(item as Branch).city}, {(item as Branch).state}</div>
                                <div className="text-muted-foreground">{(item as Branch).country}</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <div className="flex items-center space-x-1">
                                  <Phone className="h-3 w-3" />
                                  <span>{(item as Branch).phone}</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <Mail className="h-3 w-3" />
                                  <span>{(item as Branch).email}</span>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              {item.managerId ? 
                                employees.find(emp => emp.id === item.managerId)?.name || 'N/A' : 
                                'No Manager'
                              }
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">
                                {(item as Branch).employeeCount} employees
                              </Badge>
                            </TableCell>
                          </>
                        )}
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(item)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(item)}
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

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Building className="h-5 w-5" />
              <span>
                {editingItem ? 'Edit' : 'Add'} {activeTab === 'departments' ? 'Department' : 'Branch'}
              </span>
            </DialogTitle>
            <DialogDescription>
              {editingItem ? 'Update the information' : 'Add a new ' + activeTab.slice(0, -1) + ' to your organization'}
            </DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-foreground flex items-center space-x-2">
                  <Building className="h-4 w-4" />
                  <span>Basic Information</span>
                </h3>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Name *</label>
                  <Input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder={`Enter ${activeTab === 'departments' ? 'department' : 'branch'} name`}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Description</label>
                  <Input
                    type="text"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter description"
                  />
                </div>

                {activeTab === 'departments' && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Branch *</label>
                      <Select value={formData.branchId} onValueChange={(value: string) => setFormData({ ...formData, branchId: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select branch" />
                        </SelectTrigger>
                        <SelectContent>
                          {branches.map(branch => (
                            <SelectItem key={branch.id} value={branch.id}>{branch.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Budget</label>
                      <Input
                        type="number"
                        value={formData.budget}
                        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                        placeholder="Enter budget amount"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Color</label>
                      <div className="flex items-center space-x-2">
                        <Input
                          type="color"
                          value={formData.color}
                          onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                          className="w-16 h-10"
                        />
                        <Input
                          type="text"
                          value={formData.color}
                          onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                          placeholder="#3b82f6"
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Contact Information (for branches) or Manager */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-foreground flex items-center space-x-2">
                  {activeTab === 'departments' ? (
                    <>
                      <Users className="h-4 w-4" />
                      <span>Management</span>
                    </>
                  ) : (
                    <>
                      <MapPin className="h-4 w-4" />
                      <span>Location & Contact</span>
                    </>
                  )}
                </h3>
                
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

                {activeTab === 'branches' && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground">Address *</label>
                      <Input
                        type="text"
                        required
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder="Enter address"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">City *</label>
                        <Input
                          type="text"
                          required
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          placeholder="Enter city"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">State *</label>
                        <Input
                          type="text"
                          required
                          value={formData.state}
                          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                          placeholder="Enter state"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">Country *</label>
                        <Input
                          type="text"
                          required
                          value={formData.country}
                          onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                          placeholder="Enter country"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">Postal Code *</label>
                        <Input
                          type="text"
                          required
                          value={formData.postalCode}
                          onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                          placeholder="Enter postal code"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">Phone *</label>
                        <Input
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="Enter phone number"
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
                    </div>
                  </>
                )}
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
                {editingItem ? 'Update' : 'Add'} {activeTab === 'departments' ? 'Department' : 'Branch'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
