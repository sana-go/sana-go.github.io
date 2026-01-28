import type { Course, Task, Settings, Theme } from '../types';

class IndexedDBStorage {
  private dbName = 'courseSchedulerDB';
  private dbVersion = 1;
  private db: IDBDatabase | null = null;

  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);

      request.onerror = () => {
        reject(new Error('Failed to open database'));
      };

      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // 创建课程表
        if (!db.objectStoreNames.contains('courses')) {
          const courseStore = db.createObjectStore('courses', { keyPath: 'id' });
          courseStore.createIndex('dayOfWeek', 'dayOfWeek', { unique: false });
          courseStore.createIndex('startTime', 'startTime', { unique: false });
        }

        // 创建任务表
        if (!db.objectStoreNames.contains('tasks')) {
          const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
          taskStore.createIndex('dueDate', 'dueDate', { unique: false });
          taskStore.createIndex('completed', 'completed', { unique: false });
        }

        // 创建设置表
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'id' });
        }

        // 创建主题表
        if (!db.objectStoreNames.contains('themes')) {
          db.createObjectStore('themes', { keyPath: 'id' });
        }
      };
    });
  }

  // 课程相关操作
  async addCourse(courseData: Omit<Course, 'id' | 'createdAt' | 'updatedAt'>): Promise<Course> {
    const course: Course = {
      ...courseData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    return this.transaction('courses', 'readwrite', (store) => {
      store.add(course);
      return course;
    });
  }

  async getCourses(): Promise<Course[]> {
    return this.transaction('courses', 'readonly', (store) => {
      const request = store.getAll();
      return new Promise((resolve) => {
        request.onsuccess = () => resolve(request.result);
      });
    });
  }

  async getCourse(id: string): Promise<Course | null> {
    return this.transaction('courses', 'readonly', (store) => {
      const request = store.get(id);
      return new Promise((resolve) => {
        request.onsuccess = () => resolve(request.result || null);
      });
    });
  }

  async updateCourse(id: string, courseData: Partial<Course>): Promise<Course> {
    const course = await this.getCourse(id);
    if (!course) {
      throw new Error('Course not found');
    }

    const updatedCourse: Course = {
      ...course,
      ...courseData,
      updatedAt: new Date().toISOString()
    };

    return this.transaction('courses', 'readwrite', (store) => {
      store.put(updatedCourse);
      return updatedCourse;
    });
  }

  async deleteCourse(id: string): Promise<void> {
    return this.transaction('courses', 'readwrite', (store) => {
      store.delete(id);
    });
  }

  // 任务相关操作
  async addTask(taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
    const task: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    return this.transaction('tasks', 'readwrite', (store) => {
      store.add(task);
      return task;
    });
  }

  async getTasks(): Promise<Task[]> {
    return this.transaction('tasks', 'readonly', (store) => {
      const request = store.getAll();
      return new Promise((resolve) => {
        request.onsuccess = () => resolve(request.result);
      });
    });
  }

  async getTask(id: string): Promise<Task | null> {
    return this.transaction('tasks', 'readonly', (store) => {
      const request = store.get(id);
      return new Promise((resolve) => {
        request.onsuccess = () => resolve(request.result || null);
      });
    });
  }

  async updateTask(id: string, taskData: Partial<Task>): Promise<Task> {
    const task = await this.getTask(id);
    if (!task) {
      throw new Error('Task not found');
    }

    const updatedTask: Task = {
      ...task,
      ...taskData,
      updatedAt: new Date().toISOString()
    };

    return this.transaction('tasks', 'readwrite', (store) => {
      store.put(updatedTask);
      return updatedTask;
    });
  }

  async deleteTask(id: string): Promise<void> {
    return this.transaction('tasks', 'readwrite', (store) => {
      store.delete(id);
    });
  }

  // 设置相关操作
  async getSettings(): Promise<Settings> {
    const defaultSettings: Settings = {
      reminderEnabled: true,
      reminderTime: 15,
      themeId: 'default'
    };

    try {
      const settings = await this.transaction<Settings | undefined>('settings', 'readonly', (store) => {
        const request = store.get('default');
        return new Promise((resolve) => {
          request.onsuccess = () => resolve(request.result);
        });
      });

      return settings || defaultSettings;
    } catch {
      return defaultSettings;
    }
  }

  async updateSettings(settingsData: Partial<Settings>): Promise<Settings> {
    const currentSettings = await this.getSettings();
    const updatedSettings: Settings = {
      ...currentSettings,
      ...settingsData
    };

    return this.transaction('settings', 'readwrite', (store) => {
      store.put(updatedSettings, 'default');
      return updatedSettings;
    });
  }

  // 主题相关操作
  async getThemes(): Promise<Theme[]> {
    const defaultThemes: Theme[] = [
      {
        id: 'default',
        name: '默认主题',
        primaryColor: '#646cff',
        secondaryColor: '#535bf2',
        backgroundColor: '#ffffff',
        textColor: '#333333'
      },
      {
        id: 'light',
        name: '浅色主题',
        primaryColor: '#3b82f6',
        secondaryColor: '#2563eb',
        backgroundColor: '#f8fafc',
        textColor: '#1e293b'
      },
      {
        id: 'dark',
        name: '深色主题',
        primaryColor: '#8b5cf6',
        secondaryColor: '#7c3aed',
        backgroundColor: '#1e1e2e',
        textColor: '#f1f5f9'
      }
    ];

    try {
      const themes = await this.transaction<Theme[]>('themes', 'readonly', (store) => {
        const request = store.getAll();
        return new Promise((resolve) => {
          request.onsuccess = () => resolve(request.result as Theme[]);
        });
      });

      if (themes.length === 0) {
        // 初始化默认主题
        for (const theme of defaultThemes) {
          await this.transaction('themes', 'readwrite', (store) => {
            store.add(theme);
          });
        }
        return defaultThemes;
      }

      return themes;
    } catch {
      return defaultThemes;
    }
  }

  // 通用事务方法
  private async transaction<T>(
    storeName: string,
    mode: IDBTransactionMode,
    callback: (store: IDBObjectStore) => T | Promise<T>
  ): Promise<T> {
    if (!this.db) {
      await this.init();
    }

    return new Promise((resolve, reject) => {
      if (!this.db) {
        reject(new Error('Database not initialized'));
        return;
      }

      const transaction = this.db.transaction(storeName, mode);
      const store = transaction.objectStore(storeName);

      try {
        const result = callback(store);
        
        if (result instanceof Promise) {
          result.then(resolve).catch(reject);
        } else {
          resolve(result);
        }
      } catch (error) {
        reject(error);
      }

      transaction.oncomplete = () => {
        // 事务完成
      };

      transaction.onerror = () => {
        reject(new Error('Transaction failed'));
      };
    });
  }
}

export const storage = new IndexedDBStorage();
