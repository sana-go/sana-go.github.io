import React from 'react';
import type { Task } from '../types';

interface TaskListProps {
  tasks: Task[];
  courses: Array<{ id: string; name: string }>;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleComplete: (id: string, completed: boolean) => void;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, courses, onEdit, onDelete, onToggleComplete }) => {
  if (tasks.length === 0) {
    return (
      <div className="task-list empty">
        <p>暂无任务，点击"添加任务"按钮添加任务</p>
      </div>
    );
  }

  // 按截止日期排序任务，未完成的在前
  const sortedTasks = [...tasks].sort((a, b) => {
    // 未完成的任务排在前面
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    // 按截止日期排序
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  // 按完成状态分组
  const pendingTasks = sortedTasks.filter(task => !task.completed);
  const completedTasks = sortedTasks.filter(task => task.completed);

  // 获取课程名称
  const getCourseName = (courseId?: string): string => {
    if (!courseId) return '无';
    const course = courses.find(c => c.id === courseId);
    return course ? course.name : '无';
  };

  // 格式化日期
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  // 检查是否过期
  const isOverdue = (dateString: string): boolean => {
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  return (
    <div className="task-list">
      {/* 待完成任务 */}
      {pendingTasks.length > 0 && (
        <div className="task-section">
          <h3 className="section-title">待完成任务</h3>
          <div className="tasks-container">
            {pendingTasks.map(task => (
              <div key={task.id} className="task-item">
                <div className="task-checkbox">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={(e) => onToggleComplete(task.id, e.target.checked)}
                    aria-label={task.completed ? '标记为未完成' : '标记为已完成'}
                  />
                </div>
                <div className="task-content">
                  <h4 className="task-title">{task.title}</h4>
                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}
                  <div className="task-meta">
                    <span className={`task-date ${isOverdue(task.dueDate) ? 'overdue' : ''}`}>
                      截止: {formatDate(task.dueDate)}
                    </span>
                    <span className="task-course">
                      课程: {getCourseName(task.courseId)}
                    </span>
                  </div>
                </div>
                <div className="task-actions">
                  <button 
                    className="btn btn-sm btn-primary" 
                    onClick={() => onEdit(task)}
                    aria-label="编辑任务"
                  >
                    编辑
                  </button>
                  <button 
                    className="btn btn-sm btn-danger" 
                    onClick={() => onDelete(task.id)}
                    aria-label="删除任务"
                  >
                    删除
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 已完成任务 */}
      {completedTasks.length > 0 && (
        <div className="task-section">
          <h3 className="section-title">已完成任务</h3>
          <div className="tasks-container">
            {completedTasks.map(task => (
              <div key={task.id} className="task-item completed">
                <div className="task-checkbox">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={(e) => onToggleComplete(task.id, e.target.checked)}
                    aria-label="标记为未完成"
                  />
                </div>
                <div className="task-content">
                  <h4 className="task-title">{task.title}</h4>
                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}
                  <div className="task-meta">
                    <span className="task-date">
                      截止: {formatDate(task.dueDate)}
                    </span>
                    <span className="task-course">
                      课程: {getCourseName(task.courseId)}
                    </span>
                  </div>
                </div>
                <div className="task-actions">
                  <button 
                    className="btn btn-sm btn-primary" 
                    onClick={() => onEdit(task)}
                    aria-label="编辑任务"
                  >
                    编辑
                  </button>
                  <button 
                    className="btn btn-sm btn-danger" 
                    onClick={() => onDelete(task.id)}
                    aria-label="删除任务"
                  >
                    删除
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskList;
