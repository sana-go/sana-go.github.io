import React, { useState, useMemo } from 'react';
import type { Course } from '../types';

interface ScheduleGridProps {
  courses: Course[];
}

const ScheduleGrid: React.FC<ScheduleGridProps> = React.memo(({ courses }) => {
  const [currentWeek, setCurrentWeek] = useState(1);

  // 时间段定义（从早上8点到晚上10点，每节课45分钟）
  const timeSlots = useMemo(() => [
    { time: '08:00', label: '第1节' },
    { time: '08:50', label: '第2节' },
    { time: '10:00', label: '第3节' },
    { time: '10:50', label: '第4节' },
    { time: '14:00', label: '第5节' },
    { time: '14:50', label: '第6节' },
    { time: '16:00', label: '第7节' },
    { time: '16:50', label: '第8节' },
    { time: '19:00', label: '第9节' },
    { time: '19:50', label: '第10节' }
  ], []);

  // 星期定义
  const weekDays = useMemo(() => [
    { day: 1, label: '周一' },
    { day: 2, label: '周二' },
    { day: 3, label: '周三' },
    { day: 4, label: '周四' },
    { day: 5, label: '周五' },
    { day: 6, label: '周六' },
    { day: 7, label: '周日' }
  ], []);

  // 计算课程在网格中的位置
  const getCoursePosition = (course: Course) => {
    // 检查当前周是否在课程周范围内
    if (currentWeek < course.startWeek || currentWeek > course.endWeek) {
      return null;
    }

    // 检查单双周
    if (course.weekType === 'odd' && currentWeek % 2 === 0) {
      return null;
    }
    if (course.weekType === 'even' && currentWeek % 2 === 1) {
      return null;
    }

    // 计算开始和结束时间的索引
    const startIndex = timeSlots.findIndex(slot => slot.time === course.startTime);
    const endIndex = timeSlots.findIndex(slot => slot.time === course.endTime);

    if (startIndex === -1 || endIndex === -1) {
      return null;
    }

    // 计算高度（时间段数量）
    const height = endIndex - startIndex + 1;

    return {
      day: course.dayOfWeek - 1, // 转换为0-6的索引
      start: startIndex,
      height
    };
  };

  // 过滤当前周可见的课程
  const visibleCourses = useMemo(() => {
    return courses.filter(course => {
      if (currentWeek < course.startWeek || currentWeek > course.endWeek) {
        return false;
      }
      if (course.weekType === 'odd' && currentWeek % 2 === 0) {
        return false;
      }
      if (course.weekType === 'even' && currentWeek % 2 === 1) {
        return false;
      }
      return true;
    });
  }, [courses, currentWeek]);

  return (
    <div className="schedule-grid-container">
      {/* 周控制栏 */}
      <div className="week-controls">
        <button 
          className="week-btn"
          onClick={() => setCurrentWeek(prev => Math.max(1, prev - 1))}
          aria-label="上一周"
        >
          ←
        </button>
        <h3>第 {currentWeek} 周</h3>
        <button 
          className="week-btn"
          onClick={() => setCurrentWeek(prev => Math.min(20, prev + 1))}
          aria-label="下一周"
        >
          →
        </button>
      </div>

      {/* 课表网格 - 移动端适配 */}
      <div className="schedule-grid">
        {/* 星期标题 */}
        <div className="weekday-header">
          <div className="time-header-cell"></div>
          {weekDays.map((day, index) => (
            <div key={index} className="weekday-cell">
              <div className="weekday-label">{day.label}</div>
            </div>
          ))}
        </div>

        {/* 课程网格 */}
        <div className="grid-content">
          {timeSlots.map((slot, rowIndex) => (
            <div key={rowIndex} className="grid-row">
              {/* 时间标签 */}
              <div className="time-cell">
                <div className="time-label">{slot.time}</div>
                <div className="class-label">{slot.label}</div>
              </div>

              {/* 每天的课程单元格 */}
              {weekDays.map((_, colIndex) => {
                // 查找当前单元格的课程
                const cellCourses = visibleCourses.filter(course => {
                  const position = getCoursePosition(course);
                  return position && position.day === colIndex && position.start === rowIndex;
                });

                return (
                  <div key={colIndex} className="grid-cell">
                    {cellCourses.map(course => {
                      const position = getCoursePosition(course);
                      if (!position) return null;

                      return (
                        <div
                          key={course.id}
                          className="course-item"
                          style={{
                            backgroundColor: course.color,
                            opacity: 0.9,
                            gridRow: `span ${position.height}`,
                            borderRadius: '4px',
                            padding: '6px',
                            overflow: 'hidden',
                            cursor: 'pointer'
                          }}
                          title={`${course.name}\n${course.teacher}\n${course.location}\n${course.startTime}-${course.endTime}`}
                        >
                          <div className="course-name">{course.name}</div>
                          <div className="course-detail">{course.teacher}</div>
                          <div className="course-detail">{course.location}</div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* 图例 */}
      <div className="schedule-legend">
        <h4>图例</h4>
        <div className="legend-items">
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#646cff' }}></div>
            <span>课程</span>
          </div>
          <div className="legend-item">
            <span>单周: 第{currentWeek}周 {currentWeek % 2 === 1 ? '（当前周）' : ''}</span>
          </div>
          <div className="legend-item">
            <span>双周: 第{currentWeek}周 {currentWeek % 2 === 0 ? '（当前周）' : ''}</span>
          </div>
        </div>
      </div>
    </div>
  );
});

export default ScheduleGrid;
