import type { Course, Task } from '../types';

class ReminderService {
  private notificationSupported: boolean = false;

  async checkNotificationSupport(): Promise<boolean> {
    if ('Notification' in window) {
      this.notificationSupported = true;
      return true;
    }
    console.warn('Notifications are not supported in this browser');
    this.notificationSupported = false;
    return false;
  }

  async requestNotificationPermission(): Promise<boolean> {
    if (!this.notificationSupported) {
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }

    return false;
  }

  async scheduleAllReminders(courses: Course[], tasks: Task[], reminderTime: number): Promise<void> {
    const hasPermission = await this.requestNotificationPermission();
    if (!hasPermission) {
      console.warn('No notification permission');
      return;
    }

    // 清除现有的定时器
    this.clearAllReminders();

    // 为课程设置提醒
    courses.forEach(course => {
      this.scheduleCourseReminder(course, reminderTime);
    });

    // 为任务设置提醒
    tasks.forEach(task => {
      if (!task.completed) {
        this.scheduleTaskReminder(task);
      }
    });
  }

  private scheduleCourseReminder(course: Course, reminderTime: number): void {
    // 计算今天是星期几（1-7）
    const today = new Date();
    const dayOfWeek = today.getDay() || 7; // 转换为1-7，周日为7

    // 检查课程是否在今天
    if (course.dayOfWeek === dayOfWeek) {
      // 解析课程开始时间
      const [hours, minutes] = course.startTime.split(':').map(Number);
      const reminderDate = new Date();
      reminderDate.setHours(hours, minutes - reminderTime, 0, 0);

      // 检查提醒时间是否在未来
      const now = new Date();
      if (reminderDate > now) {
        const timeUntilReminder = reminderDate.getTime() - now.getTime();
        
        const timerId = setTimeout(() => {
          this.showCourseNotification(course);
        }, timeUntilReminder);

        // 存储定时器ID以便后续清除
        this.storeTimerId(timerId);
      }
    }
  }

  private scheduleTaskReminder(task: Task): void {
    const dueDate = new Date(task.dueDate);
    const now = new Date();

    // 检查任务截止日期是否在未来
    if (dueDate > now) {
      const timeUntilDue = dueDate.getTime() - now.getTime();
      
      const timerId = setTimeout(() => {
        this.showTaskNotification(task);
      }, timeUntilDue);

      // 存储定时器ID以便后续清除
      this.storeTimerId(timerId);
    }
  }

  private showCourseNotification(course: Course): void {
    if (!this.notificationSupported || Notification.permission !== 'granted') {
      return;
    }

    try {
      new Notification('课程提醒', {
        body: `${course.name}\n${course.teacher}\n${course.location}\n${course.startTime}-${course.endTime}`,
        icon: '/favicon.ico',
        tag: `course-${course.id}`,
        badge: '/favicon.ico'
      });
    } catch (error) {
      console.error('Error showing course notification:', error);
    }
  }

  private showTaskNotification(task: Task): void {
    if (!this.notificationSupported || Notification.permission !== 'granted') {
      return;
    }

    try {
      new Notification('任务提醒', {
        body: `${task.title}\n截止日期: ${new Date(task.dueDate).toLocaleDateString()}`,
        icon: '/favicon.ico',
        tag: `task-${task.id}`,
        badge: '/favicon.ico'
      });
    } catch (error) {
      console.error('Error showing task notification:', error);
    }
  }

  private clearAllReminders(): void {
    // 从localStorage获取所有定时器ID并清除
    const timerIds = this.getStoredTimerIds();
    timerIds.forEach(timerId => {
      clearTimeout(timerId);
    });
    this.clearStoredTimerIds();
  }

  private storeTimerId(timerId: number): void {
    const timerIds = this.getStoredTimerIds();
    timerIds.push(timerId);
    localStorage.setItem('reminderTimerIds', JSON.stringify(timerIds));
  }

  private getStoredTimerIds(): number[] {
    try {
      const stored = localStorage.getItem('reminderTimerIds');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  private clearStoredTimerIds(): void {
    localStorage.removeItem('reminderTimerIds');
  }

  // 手动触发通知测试
  async testNotification(): Promise<void> {
    const hasPermission = await this.requestNotificationPermission();
    if (hasPermission) {
      new Notification('测试通知', {
        body: '通知功能正常工作！',
        icon: '/favicon.ico'
      });
    } else {
      alert('通知权限未授予');
    }
  }
}

export const reminderService = new ReminderService();
