import type { Notification as NotificationType } from '@/types';

export class NotificationManager {
  private static instance: NotificationManager;
  private notifications: NotificationType[] = [];
  private isNotificationSupported: boolean = false;

  public static getInstance(): NotificationManager {
    if (!NotificationManager.instance) {
      NotificationManager.instance = new NotificationManager();
    }
    return NotificationManager.instance;
  }

  constructor() {
    // Check if notifications are supported
    this.isNotificationSupported = typeof window !== 'undefined' && 
                                  'Notification' in window && 
                                  typeof Notification === 'function';
  }

  public addNotification(notification: Omit<NotificationType, 'id' | 'timestamp' | 'read'>): void {
    const newNotification: NotificationType = {
      ...notification,
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      read: false,
    };

    this.notifications.unshift(newNotification);
    
    // Keep only last 50 notifications
    if (this.notifications.length > 50) {
      this.notifications = this.notifications.slice(0, 50);
    }

    // Save to localStorage
    localStorage.setItem('notifications', JSON.stringify(this.notifications));

    // Show browser notification if permission granted
    this.showBrowserNotification(newNotification);
  }

  public getNotifications(): NotificationType[] {
    return this.notifications;
  }

  public markAsRead(notificationId: string): void {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
      localStorage.setItem('notifications', JSON.stringify(this.notifications));
    }
  }

  public markAllAsRead(): void {
    this.notifications.forEach(n => n.read = true);
    localStorage.setItem('notifications', JSON.stringify(this.notifications));
  }

  public clearNotifications(): void {
    this.notifications = [];
    localStorage.setItem('notifications', JSON.stringify(this.notifications));
  }

  public getUnreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  private async showBrowserNotification(notification: NotificationType): Promise<void> {
    try {
      if (this.isNotificationSupported && Notification.permission === 'granted') {
        new Notification(notification.title, {
          body: notification.message,
          icon: '/favicon.ico',
          tag: notification.id,
        });
      }
    } catch (error) {
      console.warn('Browser notification failed:', error);
    }
  }

  public async requestNotificationPermission(): Promise<boolean> {
    try {
      if (this.isNotificationSupported && typeof Notification.requestPermission === 'function') {
        const permission = await Notification.requestPermission();
        return permission === 'granted';
      }
    } catch (error) {
      console.warn('Notification permission request failed:', error);
    }
    return false;
  }

  public isSupported(): boolean {
    return this.isNotificationSupported;
  }

  public loadFromStorage(): void {
    const saved = localStorage.getItem('notifications');
    if (saved) {
      this.notifications = JSON.parse(saved);
    }
  }
}

// Predefined notification templates
export const NotificationTemplates = {
  attendanceMarked: (employeeName: string, method: string) => ({
    type: 'success' as const,
    title: 'Attendance Marked',
    message: `${employeeName} marked attendance via ${method}`,
  }),
  
  employeeAdded: (employeeName: string) => ({
    type: 'success' as const,
    title: 'Employee Added',
    message: `${employeeName} has been added to the system`,
  }),
  
  employeeUpdated: (employeeName: string) => ({
    type: 'info' as const,
    title: 'Employee Updated',
    message: `${employeeName}'s information has been updated`,
  }),
  
  employeeDeleted: (employeeName: string) => ({
    type: 'warning' as const,
    title: 'Employee Removed',
    message: `${employeeName} has been removed from the system`,
  }),
  
  fingerprintRegistered: (employeeName: string) => ({
    type: 'success' as const,
    title: 'Fingerprint Registered',
    message: `${employeeName}'s fingerprint has been successfully registered`,
  }),
  
  fingerprintFailed: (employeeName: string) => ({
    type: 'error' as const,
    title: 'Fingerprint Failed',
    message: `Failed to register fingerprint for ${employeeName}`,
  }),
  
  reportGenerated: (reportName: string) => ({
    type: 'info' as const,
    title: 'Report Generated',
    message: `Report "${reportName}" has been generated and downloaded`,
  }),
  
  lowAttendance: (employeeName: string, rate: number) => ({
    type: 'warning' as const,
    title: 'Low Attendance Alert',
    message: `${employeeName} has ${rate}% attendance rate`,
  }),
  
  lateArrival: (employeeName: string, time: string) => ({
    type: 'warning' as const,
    title: 'Late Arrival',
    message: `${employeeName} arrived late at ${time}`,
  }),
};
