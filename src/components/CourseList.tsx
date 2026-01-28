import React from 'react';
import type { Course } from '../types';

interface CourseListProps {
  courses: Course[];
  onEdit: (course: Course) => void;
  onDelete: (id: string) => void;
}

const CourseList: React.FC<CourseListProps> = ({ courses, onEdit, onDelete }) => {
  if (courses.length === 0) {
    return (
      <div className="course-list empty">
        <p>暂无课程，点击"添加课程"按钮添加课程</p>
      </div>
    );
  }

  // 按星期几分组课程
  const coursesByDay = courses.reduce((acc, course) => {
    const dayKey = course.dayOfWeek;
    if (!acc[dayKey]) {
      acc[dayKey] = [];
    }
    acc[dayKey].push(course);
    return acc;
  }, {} as Record<number, Course[]>);

  // 按时间排序课程
  Object.values(coursesByDay).forEach(dayCourses => {
    dayCourses.sort((a, b) => a.startTime.localeCompare(b.startTime));
  });

  const getDayName = (day: number): string => {
    const dayNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    return dayNames[day - 1] || `星期${day}`;
  };

  const getWeekTypeText = (weekType: 'all' | 'odd' | 'even'): string => {
    switch (weekType) {
      case 'all': return '全部周';
      case 'odd': return '单周';
      case 'even': return '双周';
      default: return '全部周';
    }
  };

  return (
    <div className="course-list">
      {[1, 2, 3, 4, 5, 6, 7].map(day => {
        const dayCourses = coursesByDay[day];
        if (!dayCourses || dayCourses.length === 0) return null;

        return (
          <div key={day} className="day-section">
            <h3 className="day-title">{getDayName(day)}</h3>
            <div className="day-courses">
              {dayCourses.map(course => (
                <div key={course.id} className="course-item">
                  <div 
                    className="course-color" 
                    style={{ backgroundColor: course.color }}
                  ></div>
                  <div className="course-info">
                    <h4 className="course-name">{course.name}</h4>
                    <p className="course-time">{course.startTime} - {course.endTime}</p>
                    <p className="course-detail">{course.teacher} | {course.location}</p>
                    <p className="course-week">
                      第{course.startWeek}-{course.endWeek}周 | {getWeekTypeText(course.weekType)}
                    </p>
                  </div>
                  <div className="course-actions">
                    <button 
                      className="btn btn-sm btn-primary" 
                      onClick={() => onEdit(course)}
                      aria-label="编辑课程"
                    >
                      编辑
                    </button>
                    <button 
                      className="btn btn-sm btn-danger" 
                      onClick={() => onDelete(course.id)}
                      aria-label="删除课程"
                    >
                      删除
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default CourseList;
