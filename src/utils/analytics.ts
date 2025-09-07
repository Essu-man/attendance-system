import { Employee, AttendanceRecord, AttendanceStats, Department } from '@/types';
import { format, startOfDay, endOfDay, isWithinInterval, differenceInHours, differenceInMinutes } from 'date-fns';

export class AnalyticsManager {
  public static calculateAttendanceStats(
    employees: Employee[],
    attendanceRecords: AttendanceRecord[],
    date: Date = new Date()
  ): AttendanceStats {
    const today = startOfDay(date);
    const todayRecords = attendanceRecords.filter(record => 
      isWithinInterval(new Date(record.date), { start: today, end: endOfDay(today) })
    );

    const presentCount = todayRecords.filter(record => 
      ['present', 'late', 'work-from-home'].includes(record.status)
    ).length;

    const lateCount = todayRecords.filter(record => record.status === 'late').length;
    const absentCount = todayRecords.filter(record => record.status === 'absent').length;
    const sickLeaveCount = todayRecords.filter(record => record.status === 'sick-leave').length;
    const vacationCount = todayRecords.filter(record => record.status === 'vacation').length;
    const workFromHomeCount = todayRecords.filter(record => record.status === 'work-from-home').length;

    const activeEmployees = employees.filter(emp => emp.isActive);
    const attendanceRate = activeEmployees.length > 0 ? (presentCount / activeEmployees.length) * 100 : 0;

    // Calculate average check-in time
    const checkInTimes = todayRecords
      .filter(record => record.checkInTime)
      .map(record => new Date(record.checkInTime!).getHours() * 60 + new Date(record.checkInTime!).getMinutes());
    
    const avgMinutes = checkInTimes.length > 0 
      ? checkInTimes.reduce((sum, time) => sum + time, 0) / checkInTimes.length 
      : 0;
    
    const avgHours = Math.floor(avgMinutes / 60);
    const avgMins = Math.floor(avgMinutes % 60);
    const averageCheckInTime = `${avgHours.toString().padStart(2, '0')}:${avgMins.toString().padStart(2, '0')}`;

    // Calculate average check-out time
    const checkOutTimes = todayRecords
      .filter(record => record.checkOutTime)
      .map(record => new Date(record.checkOutTime!).getHours() * 60 + new Date(record.checkOutTime!).getMinutes());
    
    const avgOutMinutes = checkOutTimes.length > 0 
      ? checkOutTimes.reduce((sum, time) => sum + time, 0) / checkOutTimes.length 
      : 0;
    
    const avgOutHours = Math.floor(avgOutMinutes / 60);
    const avgOutMins = Math.floor(avgOutMinutes % 60);
    const averageCheckOutTime = `${avgOutHours.toString().padStart(2, '0')}:${avgOutMins.toString().padStart(2, '0')}`;

    // Calculate total work hours
    const totalWorkHours = todayRecords.reduce((total, record) => {
      if (record.totalWorkHours) {
        return total + record.totalWorkHours;
      }
      if (record.checkInTime && record.checkOutTime) {
        const hours = differenceInHours(new Date(record.checkOutTime), new Date(record.checkInTime));
        return total + Math.max(0, hours);
      }
      return total;
    }, 0);

    const averageWorkHours = presentCount > 0 ? totalWorkHours / presentCount : 0;

    // Calculate overtime hours (assuming 8 hours is standard)
    const overtimeHours = todayRecords.reduce((total, record) => {
      const workHours = record.totalWorkHours || 
        (record.checkInTime && record.checkOutTime ? 
          differenceInHours(new Date(record.checkOutTime), new Date(record.checkInTime)) : 0);
      return total + Math.max(0, workHours - 8);
    }, 0);

    // Calculate punctuality rate
    const onTimeCount = todayRecords.filter(record => 
      record.status === 'present' || record.status === 'work-from-home'
    ).length;
    const punctualityRate = presentCount > 0 ? (onTimeCount / presentCount) * 100 : 0;

    return {
      totalEmployees: activeEmployees.length,
      presentToday: presentCount,
      absentToday: absentCount,
      lateToday: lateCount,
      sickLeaveToday: sickLeaveCount,
      vacationToday: vacationCount,
      workFromHomeToday: workFromHomeCount,
      attendanceRate: Math.round(attendanceRate * 100) / 100,
      averageCheckInTime,
      averageCheckOutTime,
      totalWorkHours: Math.round(totalWorkHours * 100) / 100,
      averageWorkHours: Math.round(averageWorkHours * 100) / 100,
      overtimeHours: Math.round(overtimeHours * 100) / 100,
      punctualityRate: Math.round(punctualityRate * 100) / 100,
    };
  }

  public static getEmployeeAttendanceHistory(
    employeeId: string,
    attendanceRecords: AttendanceRecord[],
    days: number = 30
  ): AttendanceRecord[] {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return attendanceRecords
      .filter(record => 
        record.employeeId === employeeId &&
        isWithinInterval(new Date(record.date), { start: startDate, end: endDate })
      )
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  public static getDepartmentStats(
    employees: Employee[],
    attendanceRecords: AttendanceRecord[],
    date: Date = new Date()
  ): Department[] {
    const departments = Array.from(new Set(employees.map(emp => emp.department)));
    
    return departments.map(deptName => {
      const deptEmployees = employees.filter(emp => emp.department === deptName && emp.isActive);
      const today = startOfDay(date);
      const todayRecords = attendanceRecords.filter(record => 
        isWithinInterval(new Date(record.date), { start: today, end: endOfDay(today) }) &&
        deptEmployees.some(emp => emp.id === record.employeeId)
      );

      const presentCount = todayRecords.filter(record => 
        ['present', 'late', 'work-from-home'].includes(record.status)
      ).length;

      const attendanceRate = deptEmployees.length > 0 ? (presentCount / deptEmployees.length) * 100 : 0;

      return {
        id: `dept_${deptName.toLowerCase().replace(/\s+/g, '_')}`,
        name: deptName,
        employeeCount: deptEmployees.length,
        color: this.getDepartmentColor(deptName),
      };
    });
  }

  public static getAttendanceTrends(
    attendanceRecords: AttendanceRecord[],
    days: number = 30
  ): Array<{ date: string; present: number; absent: number; late: number }> {
    const trends = [];
    const today = new Date();

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      const dayStart = startOfDay(date);
      const dayEnd = endOfDay(date);
      
      const dayRecords = attendanceRecords.filter(record => 
        isWithinInterval(new Date(record.date), { start: dayStart, end: dayEnd })
      );

      const present = dayRecords.filter(record => 
        ['present', 'late', 'work-from-home'].includes(record.status)
      ).length;
      
      const absent = dayRecords.filter(record => record.status === 'absent').length;
      const late = dayRecords.filter(record => record.status === 'late').length;

      trends.push({
        date: format(date, 'MMM dd'),
        present,
        absent,
        late,
      });
    }

    return trends;
  }

  public static getTopPerformers(
    employees: Employee[],
    attendanceRecords: AttendanceRecord[],
    days: number = 30
  ): Array<{ employee: Employee; attendanceRate: number; totalDays: number }> {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return employees
      .filter(emp => emp.isActive)
      .map(employee => {
        const empRecords = attendanceRecords.filter(record => 
          record.employeeId === employee.id &&
          isWithinInterval(new Date(record.date), { start: startDate, end: endDate })
        );

        const presentDays = empRecords.filter(record => 
          ['present', 'late', 'work-from-home'].includes(record.status)
        ).length;

        const totalDays = empRecords.length;
        const attendanceRate = totalDays > 0 ? (presentDays / totalDays) * 100 : 0;

        return {
          employee,
          attendanceRate: Math.round(attendanceRate * 100) / 100,
          totalDays,
        };
      })
      .filter(item => item.totalDays > 0)
      .sort((a, b) => b.attendanceRate - a.attendanceRate)
      .slice(0, 10);
  }

  public static getAttendanceInsights(
    employees: Employee[],
    attendanceRecords: AttendanceRecord[]
  ): Array<{ type: string; message: string; severity: 'low' | 'medium' | 'high' }> {
    const insights = [];
    const today = new Date();
    const stats = this.calculateAttendanceStats(employees, attendanceRecords, today);

    // Low attendance rate insight
    if (stats.attendanceRate < 80) {
      insights.push({
        type: 'attendance',
        message: `Overall attendance rate is ${stats.attendanceRate}%, which is below the recommended 80%`,
        severity: stats.attendanceRate < 60 ? 'high' : 'medium',
      });
    }

    // High late arrivals insight
    if (stats.lateToday > stats.presentToday * 0.3) {
      insights.push({
        type: 'punctuality',
        message: `${stats.lateToday} employees arrived late today, representing ${Math.round((stats.lateToday / stats.presentToday) * 100)}% of present employees`,
        severity: 'medium',
      });
    }

    // High overtime insight
    if (stats.overtimeHours > stats.presentToday * 2) {
      insights.push({
        type: 'overtime',
        message: `Total overtime hours today is ${stats.overtimeHours}, averaging ${Math.round(stats.overtimeHours / stats.presentToday)} hours per employee`,
        severity: 'medium',
      });
    }

    // Work from home trend
    if (stats.workFromHomeToday > 0) {
      insights.push({
        type: 'workplace',
        message: `${stats.workFromHomeToday} employees are working from home today`,
        severity: 'low',
      });
    }

    return insights;
  }

  private static getDepartmentColor(departmentName: string): string {
    const colors = [
      'bg-blue-500',
      'bg-green-500',
      'bg-purple-500',
      'bg-yellow-500',
      'bg-red-500',
      'bg-indigo-500',
      'bg-pink-500',
      'bg-teal-500',
    ];
    
    const hash = departmentName.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    return colors[Math.abs(hash) % colors.length];
  }
}
