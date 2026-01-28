import type { Course, Task } from '../types';

class ImportExportService {
  // 导出课程为CSV格式
  exportCoursesToCSV(courses: Course[]): string {
    const headers = ['课程名称', '教师', '地点', '星期', '开始时间', '结束时间', '开始周', '结束周', '周类型', '颜色'];
    
    const rows = courses.map(course => [
      course.name,
      course.teacher,
      course.location,
      course.dayOfWeek,
      course.startTime,
      course.endTime,
      course.startWeek,
      course.endWeek,
      this.getWeekTypeText(course.weekType),
      course.color
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
    
    return csvContent;
  }

  // 解析CSV格式的课程数据
  parseCSV(csvContent: string): Omit<Course, 'id' | 'createdAt' | 'updatedAt'>[] {
    const lines = csvContent.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      return [];
    }

    // 跳过表头
    const dataLines = lines.slice(1);
    
    return dataLines.map(line => {
      // 解析CSV行，处理带引号的字段
      const cells = this.parseCSVLine(line);
      if (cells.length < 10) {
        return null;
      }

      return {
        name: cells[0],
        teacher: cells[1],
        location: cells[2],
        dayOfWeek: parseInt(cells[3]),
        startTime: cells[4],
        endTime: cells[5],
        startWeek: parseInt(cells[6]),
        endWeek: parseInt(cells[7]),
        weekType: this.getWeekTypeValue(cells[8]),
        color: cells[9]
      };
    }).filter((course): course is Omit<Course, 'id' | 'createdAt' | 'updatedAt'> => course !== null);
  }

  // 解析CSV行
  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];

      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current);
        current = '';
      } else {
        current += char;
      }
    }

    result.push(current);
    return result;
  }

  // 导出所有数据为JSON格式
  exportAllData(courses: Course[], tasks: Task[]): string {
    const backupData = {
      courses,
      tasks,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
    
    return JSON.stringify(backupData, null, 2);
  }

  // 解析JSON格式的备份数据
  parseBackup(jsonContent: string): { courses: Omit<Course, 'id' | 'createdAt' | 'updatedAt'>[], tasks: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>[] } {
    try {
      const backupData = JSON.parse(jsonContent);
      
      const courses = (backupData.courses || []).map((course: any) => ({
        name: course.name,
        teacher: course.teacher,
        location: course.location,
        dayOfWeek: course.dayOfWeek,
        startTime: course.startTime,
        endTime: course.endTime,
        startWeek: course.startWeek,
        endWeek: course.endWeek,
        weekType: course.weekType,
        color: course.color
      }));
      
      const tasks = (backupData.tasks || []).map((task: any) => ({
        title: task.title,
        description: task.description,
        dueDate: task.dueDate,
        courseId: task.courseId,
        completed: task.completed
      }));
      
      return { courses, tasks };
    } catch (error) {
      console.error('Error parsing backup data:', error);
      return { courses: [], tasks: [] };
    }
  }

  // 下载CSV文件
  downloadCSV(csvContent: string, filename: string): void {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // 下载JSON备份文件
  downloadBackup(jsonContent: string, filename: string): void {
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // 读取文件内容
  async readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        resolve(e.target?.result as string);
      };
      reader.onerror = () => {
        reject(new Error('Failed to read file'));
      };
      reader.readAsText(file);
    });
  }

  // 获取周类型的文本表示
  private getWeekTypeText(weekType: 'all' | 'odd' | 'even'): string {
    switch (weekType) {
      case 'all': return '全部';
      case 'odd': return '单周';
      case 'even': return '双周';
      default: return '全部';
    }
  }

  // 获取周类型的值
  private getWeekTypeValue(weekTypeText: string): 'all' | 'odd' | 'even' {
    switch (weekTypeText.trim()) {
      case '全部': return 'all';
      case '单周': return 'odd';
      case '双周': return 'even';
      default: return 'all';
    }
  }

  // 导入课程数据
  async importCoursesFromFile(file: File): Promise<Omit<Course, 'id' | 'createdAt' | 'updatedAt'>[]> {
    try {
      const content = await this.readFileAsText(file);
      return this.parseCSV(content);
    } catch (error) {
      console.error('Error importing courses:', error);
      return [];
    }
  }

  // 导入备份数据
  async importBackupFromFile(file: File): Promise<{ courses: Omit<Course, 'id' | 'createdAt' | 'updatedAt'>[], tasks: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>[] }> {
    try {
      const content = await this.readFileAsText(file);
      return this.parseBackup(content);
    } catch (error) {
      console.error('Error importing backup:', error);
      return { courses: [], tasks: [] };
    }
  }
}

export const importExportService = new ImportExportService();
