import React, { useState, useEffect } from 'react';
import type { Course } from '../types';

interface CourseFormProps {
  course?: Course;
  onSubmit: (courseData: Omit<Course, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
}

const CourseForm: React.FC<CourseFormProps> = ({ course, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState<Omit<Course, 'id' | 'createdAt' | 'updatedAt'>>({
    name: '',
    teacher: '',
    location: '',
    dayOfWeek: 1,
    startTime: '08:00',
    endTime: '08:50',
    startWeek: 1,
    endWeek: 16,
    weekType: 'all',
    color: '#646cff'
  });

  useEffect(() => {
    if (course) {
      setFormData({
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
      });
    }
  }, [course]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'dayOfWeek' || name === 'startWeek' || name === 'endWeek' ? parseInt(value) : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="course-form">
      <h3>{course ? '编辑课程' : '添加课程'}</h3>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">课程名称 *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            placeholder="请输入课程名称"
          />
        </div>

        <div className="form-group">
          <label htmlFor="teacher">教师</label>
          <input
            type="text"
            id="teacher"
            name="teacher"
            value={formData.teacher}
            onChange={handleChange}
            placeholder="请输入教师姓名"
          />
        </div>

        <div className="form-group">
          <label htmlFor="location">地点</label>
          <input
            type="text"
            id="location"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="请输入上课地点"
          />
        </div>

        <div className="form-group">
          <label htmlFor="dayOfWeek">星期</label>
          <select
            id="dayOfWeek"
            name="dayOfWeek"
            value={formData.dayOfWeek}
            onChange={handleChange}
          >
            {[1, 2, 3, 4, 5, 6, 7].map(day => (
              <option key={day} value={day}>
                {['周一', '周二', '周三', '周四', '周五', '周六', '周日'][day - 1]}
              </option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="startTime">开始时间</label>
            <input
              type="time"
              id="startTime"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="endTime">结束时间</label>
            <input
              type="time"
              id="endTime"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="startWeek">开始周</label>
            <input
              type="number"
              id="startWeek"
              name="startWeek"
              min="1"
              max="20"
              value={formData.startWeek}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label htmlFor="endWeek">结束周</label>
            <input
              type="number"
              id="endWeek"
              name="endWeek"
              min="1"
              max="20"
              value={formData.endWeek}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="weekType">周类型</label>
          <select
            id="weekType"
            name="weekType"
            value={formData.weekType}
            onChange={handleChange}
          >
            <option value="all">全部</option>
            <option value="odd">单周</option>
            <option value="even">双周</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="color">课程颜色</label>
          <div className="color-picker">
            <input
              type="color"
              id="color"
              name="color"
              value={formData.color}
              onChange={handleChange}
            />
            <span className="color-preview" style={{ backgroundColor: formData.color }}></span>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            取消
          </button>
          <button type="submit" className="btn btn-primary">
            {course ? '保存修改' : '添加课程'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CourseForm;
