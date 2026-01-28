import { useState, useEffect } from 'react'
import './App.css'
import CourseForm from './components/CourseForm'
import CourseList from './components/CourseList'
import ScheduleGrid from './components/ScheduleGrid'
import TaskForm from './components/TaskForm'
import TaskList from './components/TaskList'
import type { Course, Task, Settings } from './types'
import { storage } from './storage/indexedDB'
import { reminderService } from './services/ReminderService'
import { importExportService } from './services/ImportExportService'

function App() {
  const [activeTab, setActiveTab] = useState('schedule')
  const [courses, setCourses] = useState<Course[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [settings, setSettings] = useState<Settings | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingCourse, setEditingCourse] = useState<Course | undefined>(undefined)
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined)

  useEffect(() => {
    // 初始化存储并加载数据
    const init = async () => {
      try {
        await storage.init()
        
        // 加载课程
        const loadedCourses = await storage.getCourses()
        setCourses(loadedCourses)
        
        // 加载任务
        const loadedTasks = await storage.getTasks()
        setTasks(loadedTasks)
        
        // 加载设置
        const loadedSettings = await storage.getSettings()
        setSettings(loadedSettings)
        
        // 检查通知权限并初始化提醒
        await reminderService.checkNotificationSupport()
        if (loadedSettings?.reminderEnabled) {
          reminderService.scheduleAllReminders(
            loadedCourses,
            loadedTasks,
            loadedSettings.reminderTime
          )
        }
        
        // 初始化主题
        applyTheme(loadedSettings?.themeId || 'default')
      } catch (error) {
        console.error('Failed to initialize storage:', error)
      } finally {
        setIsLoading(false)
      }
    }
    init()
  }, [])

  // 当课程或任务变化时更新提醒
  useEffect(() => {
    if (settings?.reminderEnabled && courses.length > 0) {
      reminderService.scheduleAllReminders(courses, tasks, settings.reminderTime)
    }
  }, [courses, tasks, settings])

  const handleAddCourse = () => {
    setEditingCourse(undefined)
    setShowForm(true)
  }

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course)
    setShowForm(true)
  }

  const handleDeleteCourse = async (id: string) => {
    if (confirm('确定要删除这门课程吗？')) {
      try {
        await storage.deleteCourse(id)
        setCourses(prev => prev.filter(course => course.id !== id))
      } catch (error) {
        console.error('Failed to delete course:', error)
        alert('删除课程失败')
      }
    }
  }

  const handleSubmitCourse = async (courseData: Omit<Course, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      if (editingCourse) {
        // 更新课程
        const updatedCourse = await storage.updateCourse(editingCourse.id, courseData)
        setCourses(prev => prev.map(course => 
          course.id === editingCourse.id ? updatedCourse : course
        ))
      } else {
        // 添加新课程
        const newCourse = await storage.addCourse(courseData)
        setCourses(prev => [...prev, newCourse])
      }
      setShowForm(false)
      setEditingCourse(undefined)
    } catch (error) {
      console.error('Failed to save course:', error)
      alert('保存课程失败')
    }
  }

  // 任务管理相关函数
  const handleAddTask = () => {
    setEditingTask(undefined)
    setShowTaskForm(true)
  }

  const handleEditTask = (task: Task) => {
    setEditingTask(task)
    setShowTaskForm(true)
  }

  const handleDeleteTask = async (id: string) => {
    if (confirm('确定要删除这个任务吗？')) {
      try {
        await storage.deleteTask(id)
        setTasks(prev => prev.filter(task => task.id !== id))
      } catch (error) {
        console.error('Failed to delete task:', error)
        alert('删除任务失败')
      }
    }
  }

  const handleToggleTaskComplete = async (id: string, completed: boolean) => {
    try {
      const task = tasks.find(t => t.id === id)
      if (task) {
        const updatedTask = await storage.updateTask(id, { completed })
        setTasks(prev => prev.map(t => t.id === id ? updatedTask : t))
      }
    } catch (error) {
      console.error('Failed to update task:', error)
      alert('更新任务失败')
    }
  }

  const handleSubmitTask = async (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      if (editingTask) {
        // 更新任务
        const updatedTask = await storage.updateTask(editingTask.id, taskData)
        setTasks(prev => prev.map(task => 
          task.id === editingTask.id ? updatedTask : task
        ))
      } else {
        // 添加新任务
        const newTask = await storage.addTask(taskData)
        setTasks(prev => [...prev, newTask])
      }
      setShowTaskForm(false)
      setEditingTask(undefined)
    } catch (error) {
      console.error('Failed to save task:', error)
      alert('保存任务失败')
    }
  }

  // 主题应用函数
  const applyTheme = (themeId: string) => {
    const root = document.documentElement
    if (themeId === 'light') {
      root.classList.add('light-theme')
      root.classList.remove('dark-theme')
    } else {
      root.classList.add('dark-theme')
      root.classList.remove('light-theme')
    }
  }

  // 数据导入导出相关函数
  const handleExportCourses = () => {
    const csvContent = importExportService.exportCoursesToCSV(courses)
    const filename = `courses_${new Date().toISOString().slice(0, 10)}.csv`
    importExportService.downloadCSV(csvContent, filename)
  }

  const handleImportCourses = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.csv'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        try {
          const content = await importExportService.readFileAsText(file)
          const importedCourses = importExportService.parseCSV(content)
          
          if (importedCourses.length > 0) {
            if (confirm(`确定要导入 ${importedCourses.length} 门课程吗？这将会添加到现有课程中。`)) {
              // 批量添加课程
              for (const courseData of importedCourses) {
                const newCourse = await storage.addCourse(courseData)
                setCourses(prev => [...prev, newCourse])
              }
              alert(`成功导入 ${importedCourses.length} 门课程`)
            }
          } else {
            alert('未解析到课程数据')
          }
        } catch (error) {
          console.error('Failed to import courses:', error)
          alert('导入课程失败，请检查文件格式')
        }
      }
    }
    input.click()
  }

  const handleExportBackup = () => {
    const backupData = importExportService.exportAllData(courses, tasks)
    const filename = `backup_${new Date().toISOString().slice(0, 10)}.json`
    importExportService.downloadBackup(backupData, filename)
  }

  const handleImportBackup = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        try {
          const content = await importExportService.readFileAsText(file)
          const { courses: importedCourses, tasks: importedTasks } = importExportService.parseBackup(content)
          
          if (importedCourses.length > 0 || importedTasks.length > 0) {
            if (confirm('确定要导入备份数据吗？这将会覆盖现有数据。')) {
              // 清空现有数据
              for (const course of courses) {
                await storage.deleteCourse(course.id)
              }
              for (const task of tasks) {
                await storage.deleteTask(task.id)
              }
              
              // 导入新数据
              const newCourses: Course[] = []
              for (const courseData of importedCourses) {
                const newCourse = await storage.addCourse(courseData)
                newCourses.push(newCourse)
              }
              
              const newTasks: Task[] = []
              for (const taskData of importedTasks) {
                const newTask = await storage.addTask(taskData)
                newTasks.push(newTask)
              }
              
              setCourses(newCourses)
              setTasks(newTasks)
              alert('成功导入备份数据')
            }
          } else {
            alert('备份文件中没有数据')
          }
        } catch (error) {
          console.error('Failed to import backup:', error)
          alert('导入备份失败，请检查文件格式')
        }
      }
    }
    input.click()
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>智能课程表</h1>
        <nav className="nav-tabs">
          <button 
            className={activeTab === 'schedule' ? 'active' : ''}
            onClick={() => setActiveTab('schedule')}
          >
            课程表
          </button>
          <button 
            className={activeTab === 'courses' ? 'active' : ''}
            onClick={() => setActiveTab('courses')}
          >
            课程管理
          </button>
          <button 
            className={activeTab === 'tasks' ? 'active' : ''}
            onClick={() => setActiveTab('tasks')}
          >
            任务管理
          </button>
          <button 
            className={activeTab === 'settings' ? 'active' : ''}
            onClick={() => setActiveTab('settings')}
          >
            设置
          </button>
        </nav>
      </header>
      
      <main className="app-content">
        {activeTab === 'schedule' && (
          <div className="schedule-view">
            <h2>周视图课表</h2>
            {isLoading ? (
              <div className="loading">加载中...</div>
            ) : (
              <ScheduleGrid courses={courses} />
            )}
          </div>
        )}
        
        {activeTab === 'courses' && (
          <div className="courses-view">
            <div className="courses-header">
              <h2>课程管理</h2>
              <button className="add-course-btn" onClick={handleAddCourse}>
                添加课程
              </button>
            </div>
            
            {isLoading ? (
              <div className="loading">加载中...</div>
            ) : showForm ? (
              <CourseForm
                course={editingCourse}
                onSubmit={handleSubmitCourse}
                onCancel={() => {
                  setShowForm(false)
                  setEditingCourse(undefined)
                }}
              />
            ) : (
              <CourseList
                courses={courses}
                onEdit={handleEditCourse}
                onDelete={handleDeleteCourse}
              />
            )}
          </div>
        )}
        
        {activeTab === 'tasks' && (
          <div className="tasks-view">
            <div className="tasks-header">
              <h2>任务管理</h2>
              <button className="add-task-btn" onClick={handleAddTask}>
                添加任务
              </button>
            </div>
            
            {isLoading ? (
              <div className="loading">加载中...</div>
            ) : showTaskForm ? (
              <TaskForm
                task={editingTask}
                courses={courses.map(course => ({ id: course.id, name: course.name }))}
                onSubmit={handleSubmitTask}
                onCancel={() => {
                  setShowTaskForm(false)
                  setEditingTask(undefined)
                }}
              />
            ) : (
              <TaskList
                tasks={tasks}
                courses={courses.map(course => ({ id: course.id, name: course.name }))}
                onEdit={handleEditTask}
                onDelete={handleDeleteTask}
                onToggleComplete={handleToggleTaskComplete}
              />
            )}
          </div>
        )}
        
        {activeTab === 'settings' && (
          <div className="settings-view">
            <h2>设置</h2>
            
            <div className="settings-section">
              <h3>数据管理</h3>
              <div className="settings-grid">
                <button className="settings-btn" onClick={handleImportCourses}>
                  导入课程 (CSV)
                </button>
                <button className="settings-btn" onClick={handleExportCourses}>
                  导出课程 (CSV)
                </button>
                <button className="settings-btn" onClick={handleImportBackup}>
                  导入备份 (JSON)
                </button>
                <button className="settings-btn" onClick={handleExportBackup}>
                  导出备份 (JSON)
                </button>
              </div>
            </div>
            
            <div className="settings-section">
              <h3>外观设置</h3>
              <div className="settings-item">
                <label>
                  主题：
                  <select 
                    value={settings?.themeId || 'default'}
                    onChange={async (e) => {
                      if (settings) {
                        const updatedSettings = await storage.updateSettings({ themeId: e.target.value })
                        setSettings(updatedSettings)
                        // 应用主题
                        applyTheme(e.target.value)
                      }
                    }}
                  >
                    <option value="default">默认主题</option>
                    <option value="light">浅色主题</option>
                  </select>
                </label>
              </div>
            </div>
            
            <div className="settings-section">
              <h3>通知设置</h3>
              <div className="settings-item">
                <label>
                  <input 
                    type="checkbox" 
                    checked={settings?.reminderEnabled || false}
                    onChange={async (e) => {
                      if (settings) {
                        const updatedSettings = await storage.updateSettings({ reminderEnabled: e.target.checked })
                        setSettings(updatedSettings)
                      }
                    }}
                  />
                  启用课程提醒
                </label>
              </div>
              <div className="settings-item">
                <label>
                  提前提醒时间：
                  <input 
                    type="number" 
                    min="1" 
                    max="60" 
                    value={settings?.reminderTime || 15}
                    onChange={async (e) => {
                      if (settings) {
                        const updatedSettings = await storage.updateSettings({ reminderTime: parseInt(e.target.value) })
                        setSettings(updatedSettings)
                      }
                    }}
                  />
                  分钟
                </label>
              </div>
            </div>
          </div>
        )}
      </main>
      
      <footer className="app-footer">
        <p>© 2026 智能课程表 - 移动端应用</p>
      </footer>
    </div>
  )
}

export default App
