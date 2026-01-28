export interface Course {
  id: string;
  name: string;
  teacher: string;
  location: string;
  dayOfWeek: number; // 1-7, 周一到周日
  startTime: string; // 格式: "HH:MM"
  endTime: string; // 格式: "HH:MM"
  startWeek: number;
  endWeek: number;
  weekType: 'all' | 'odd' | 'even';
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  courseId?: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Settings {
  reminderEnabled: boolean;
  reminderTime: number; // 提前提醒时间（分钟）
  themeId: string;
}

export interface Theme {
  id: string;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
}
