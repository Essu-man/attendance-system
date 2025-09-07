'use client';

import React, { useState, useEffect } from 'react';
import { Fingerprint, Users, Clock, CheckCircle, AlertCircle, XCircle } from 'lucide-react';
import { Employee, AttendanceRecord } from '@/types';
import { FingerprintScanner } from '@/utils/fingerprint';

interface AttendanceFormProps {
  employees: Employee[];
  onAttendanceSubmit: (records: AttendanceRecord[]) => void;
}

export default function AttendanceForm({ employees, onAttendanceSubmit }: AttendanceFormProps) {
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [attendanceStatus, setAttendanceStatus] = useState<'present' | 'absent' | 'late' | 'half-day'>('present');
  const [notes, setNotes] = useState('');
  const [isFingerprintSupported, setIsFingerprintSupported] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string>('');

  const fingerprintScanner = FingerprintScanner.getInstance();

  useEffect(() => {
    setIsFingerprintSupported(fingerprintScanner.isSupported());
  }, []);

  const handleFingerprintScan = async () => {
    if (!selectedEmployee) {
      alert('Please select an employee first');
      return;
    }

    setIsScanning(true);
    setScanResult('');

    try {
      if (fingerprintScanner.hasRegisteredFingerprint(selectedEmployee.id)) {
        const isAuthenticated = await fingerprintScanner.authenticateFingerprint(selectedEmployee.id);
        if (isAuthenticated) {
          setScanResult('Fingerprint verified successfully!');
          handleSubmitAttendance('fingerprint');
        } else {
          setScanResult('Fingerprint verification failed. Please try again.');
        }
      } else {
        const isRegistered = await fingerprintScanner.registerFingerprint(selectedEmployee.id);
        if (isRegistered) {
          setScanResult('Fingerprint registered successfully! You can now use it for future attendance.');
        } else {
          setScanResult('Fingerprint registration failed. Please try again.');
        }
      }
    } catch (error) {
      setScanResult('Fingerprint operation failed. Please try again.');
      console.error('Fingerprint error:', error);
    } finally {
      setIsScanning(false);
    }
  };

  const handleSubmitAttendance = (method: 'fingerprint' | 'manual' | 'card' = 'manual') => {
    if (!selectedEmployee) {
      alert('Please select an employee');
      return;
    }

    const now = new Date();
    const attendanceRecord: AttendanceRecord = {
      id: `attendance_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      employeeId: selectedEmployee.id,
      date: now,
      checkInTime: attendanceStatus !== 'absent' ? now : undefined,
      status: attendanceStatus,
      notes: notes.trim() || undefined,
      method,
    };

    // Get existing records from localStorage
    const existingRecords = JSON.parse(localStorage.getItem('attendanceRecords') || '[]');
    const updatedRecords = [...existingRecords, attendanceRecord];
    
    // Update localStorage
    localStorage.setItem('attendanceRecords', JSON.stringify(updatedRecords));
    
    // Notify parent component
    onAttendanceSubmit(updatedRecords);

    // Reset form
    setSelectedEmployee(null);
    setAttendanceStatus('present');
    setNotes('');
    setScanResult('');

    alert(`Attendance recorded successfully for ${selectedEmployee.name}`);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'late':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />;
      case 'absent':
        return <XCircle className="h-5 w-5 text-red-500" />;
      case 'half-day':
        return <Clock className="h-5 w-5 text-blue-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Mark Attendance</h1>
        <p className="text-gray-600">Record employee attendance using fingerprint or manual entry</p>
      </div>

      {/* Employee Selection */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Employee
        </label>
        <select
          value={selectedEmployee?.id || ''}
          onChange={(e) => {
            const employee = employees.find(emp => emp.id === e.target.value);
            setSelectedEmployee(employee || null);
          }}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Choose an employee...</option>
          {employees.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.name} - {employee.employeeId} ({employee.department})
            </option>
          ))}
        </select>
      </div>

      {/* Attendance Status */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Attendance Status
        </label>
        <div className="grid grid-cols-2 gap-3">
          {[
            { value: 'present', label: 'Present', icon: CheckCircle, color: 'green' },
            { value: 'late', label: 'Late', icon: AlertCircle, color: 'yellow' },
            { value: 'absent', label: 'Absent', icon: XCircle, color: 'red' },
            { value: 'half-day', label: 'Half Day', icon: Clock, color: 'blue' },
          ].map(({ value, label, icon: Icon, color }) => (
            <button
              key={value}
              onClick={() => setAttendanceStatus(value as any)}
              className={`flex items-center justify-center p-3 rounded-lg border-2 transition-colors ${
                attendanceStatus === value
                  ? `border-${color}-500 bg-${color}-50 text-${color}-700`
                  : 'border-gray-200 hover:border-gray-300 text-gray-700'
              }`}
            >
              <Icon className="h-5 w-5 mr-2" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Notes (Optional)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="Add any notes about this attendance record..."
        />
      </div>

      {/* Fingerprint Section */}
      {isFingerprintSupported && (
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center mb-4">
            <Fingerprint className="h-6 w-6 text-blue-500 mr-2" />
            <h3 className="text-lg font-medium text-gray-900">Fingerprint Authentication</h3>
          </div>
          
          {selectedEmployee && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{selectedEmployee.name}</p>
                  <p className="text-sm text-gray-500">
                    {fingerprintScanner.hasRegisteredFingerprint(selectedEmployee.id)
                      ? 'Fingerprint registered'
                      : 'No fingerprint registered'
                    }
                  </p>
                </div>
                <button
                  onClick={handleFingerprintScan}
                  disabled={isScanning}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Fingerprint className="h-4 w-4 mr-2" />
                  {isScanning ? 'Scanning...' : 
                   fingerprintScanner.hasRegisteredFingerprint(selectedEmployee.id) 
                     ? 'Verify Fingerprint' 
                     : 'Register Fingerprint'
                  }
                </button>
              </div>
              
              {scanResult && (
                <div className={`p-3 rounded-lg ${
                  scanResult.includes('success') || scanResult.includes('verified')
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}>
                  {scanResult}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Manual Submit */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="flex items-center mb-4">
          <Users className="h-6 w-6 text-gray-500 mr-2" />
          <h3 className="text-lg font-medium text-gray-900">Manual Entry</h3>
        </div>
        
        <div className="flex space-x-3">
          <button
            onClick={() => handleSubmitAttendance('manual')}
            disabled={!selectedEmployee}
            className="flex-1 flex items-center justify-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Users className="h-4 w-4 mr-2" />
            Submit Manually
          </button>
          
          <button
            onClick={() => handleSubmitAttendance('card')}
            disabled={!selectedEmployee}
            className="flex-1 flex items-center justify-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Clock className="h-4 w-4 mr-2" />
            Card Entry
          </button>
        </div>
      </div>

      {/* Fingerprint Support Notice */}
      {!isFingerprintSupported && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-yellow-500 mr-2" />
            <p className="text-sm text-yellow-700">
              Fingerprint authentication is not supported on this device. You can still use manual entry methods.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
