import { useState, useEffect, useCallback, useRef } from 'react';
import { Task, RecurrenceRule } from '../types';
import { TASKS_STORAGE_KEY } from '../constants';

interface UseTasksProps {
  onTaskCreated: () => void;
  onTaskCompleted: (xp: number, completionCount: number) => void;
}

export const useTasks = ({ onTaskCreated, onTaskCompleted }: UseTasksProps) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const notificationTimeoutIds = useRef<Map<string, number>>(new Map());

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Load tasks from local storage
  useEffect(() => {
    try {
      const storedTasks = localStorage.getItem(TASKS_STORAGE_KEY);
      if (storedTasks) {
        setTasks(JSON.parse(storedTasks));
      }
    } catch (error) {
      console.error("Failed to load tasks from local storage", error);
    }
    setIsInitialized(true);
  }, []);

  // Persist tasks and manage reminders
  useEffect(() => {
    if (isInitialized) {
      try {
        localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));

        // Clear existing reminders
        notificationTimeoutIds.current.forEach(clearTimeout);
        notificationTimeoutIds.current.clear();

        // Set new reminders
        tasks.forEach(task => {
          if (task.reminder && !task.isCompleted) {
            const dueTime = new Date(task.dueDate).getTime();
            const now = Date.now();
            const delay = dueTime - now;

            if (delay > 0) {
              const timeoutId = window.setTimeout(() => {
                if (Notification.permission === 'granted') {
                  new Notification('DailyXP Reminder', {
                    body: task.title,
                    icon: '/favicon.ico',
                  });
                }
              }, delay);
              notificationTimeoutIds.current.set(task.id, timeoutId);
            }
          }
        });

      } catch (error) {
        console.error("Failed to save tasks or set reminders", error);
      }
    }
     // Cleanup timeouts on unmount
    return () => {
      notificationTimeoutIds.current.forEach(clearTimeout);
    };
  }, [tasks, isInitialized]);

  const addTask = useCallback((title: string, recurrence: RecurrenceRule, dueDate: string, reminder: boolean) => {
    if (title.trim() === '') return;
    const newTask: Task = {
      id: `${Date.now()}-${Math.random()}`,
      title,
      recurrence,
      dueDate,
      reminder,
      isCompleted: false,
      completionCount: 0,
    };
    setTasks(prevTasks => [...prevTasks, newTask].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()));
    onTaskCreated();
  }, [onTaskCreated]);

  const updateTask = useCallback((id: string, updates: Partial<Omit<Task, 'id' | 'completionCount'>>) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === id ? { ...task, ...updates } : task
      ).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    );
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== id));
  }, []);

  const getNextDueDate = (task: Task): string => {
      const currentDueDate = new Date(task.dueDate);
      const newDueDate = new Date(currentDueDate);
      
      switch (task.recurrence.type) {
          case 'daily':
              newDueDate.setDate(currentDueDate.getDate() + 1);
              break;
          case 'weekly':
              const sortedDays = [...task.recurrence.days].sort((a, b) => a - b);
              if (sortedDays.length === 0) return newDueDate.toISOString();
              
              const currentDayOfWeek = currentDueDate.getDay();
              let nextDayOfWeek = sortedDays.find(day => day > currentDayOfWeek);
              
              let daysToAdd;
              if (nextDayOfWeek !== undefined) {
                  daysToAdd = nextDayOfWeek - currentDayOfWeek;
              } else {
                  // Wrap to the first occurrence in the next week
                  nextDayOfWeek = sortedDays[0];
                  daysToAdd = (7 - currentDayOfWeek) + nextDayOfWeek;
              }
              newDueDate.setDate(currentDueDate.getDate() + daysToAdd);
              break;
          case 'monthly':
              const targetDay = task.recurrence.day;
              newDueDate.setMonth(currentDueDate.getMonth() + 1, 1);
              const lastDayOfNextMonth = new Date(newDueDate.getFullYear(), newDueDate.getMonth() + 1, 0).getDate();
              newDueDate.setDate(Math.min(targetDay, lastDayOfNextMonth));
              break;
          default:
              return task.dueDate;
      }
      return newDueDate.toISOString();
  }

  const toggleTask = useCallback((id:string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    if (!task.isCompleted) {
        // Award XP on completion
        const baseXP = 10;
        const bonusXP = task.recurrence.type !== 'none' ? Math.floor(baseXP * 0.05 * task.completionCount) : 0;
        onTaskCompleted(baseXP + bonusXP, task.completionCount);

        if (task.recurrence.type !== 'none') {
            const newDueDate = getNextDueDate(task);
            setTasks(prev => prev.map(t => t.id === id ? {...t, dueDate: newDueDate, isCompleted: false, completionCount: t.completionCount + 1} : t)
                                 .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()));
        } else {
            setTasks(prev => prev.map(t => t.id === id ? {...t, isCompleted: true} : t));
        }
    } else {
        // Un-completing a one-time task
        setTasks(prev => prev.map(t => t.id === id ? {...t, isCompleted: false} : t));
    }
  }, [tasks, onTaskCompleted]);

  return { tasks, addTask, updateTask, deleteTask, toggleTask };
};
