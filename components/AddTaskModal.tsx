import React, { useState, useEffect } from 'react';
import { RecurrenceRule, RecurrenceType, Task } from '../types';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTask: (title: string, recurrence: RecurrenceRule, dueDate: string, reminder: boolean) => void;
  onUpdateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'completionCount'>>) => void;
  taskToEdit?: Task | null;
}

const WEEK_DAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

const getLocalDateTimeString = (date: Date) => {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, onAddTask, onUpdateTask, taskToEdit }) => {
  const [title, setTitle] = useState('');
  const [recurrenceType, setRecurrenceType] = useState<RecurrenceType>('none');
  const [weeklyDays, setWeeklyDays] = useState<Set<number>>(new Set());
  const [monthlyDay, setMonthlyDay] = useState<number>(1);
  const [dueDate, setDueDate] = useState(getLocalDateTimeString(new Date()));
  const [reminder, setReminder] = useState(true);

  const isEditing = !!taskToEdit;

  useEffect(() => {
    if (isOpen) {
      if (isEditing && taskToEdit) {
        setTitle(taskToEdit.title);
        setRecurrenceType(taskToEdit.recurrence.type);
        if (taskToEdit.recurrence.type === 'weekly') {
          setWeeklyDays(new Set(taskToEdit.recurrence.days));
        } else if (taskToEdit.recurrence.type === 'monthly') {
          setMonthlyDay(taskToEdit.recurrence.day);
        } else {
          setWeeklyDays(new Set());
          setMonthlyDay(1);
        }
        setDueDate(getLocalDateTimeString(new Date(taskToEdit.dueDate)));
        setReminder(taskToEdit.reminder);
      } else {
        // Reset to defaults for new task
        setTitle('');
        setRecurrenceType('none');
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(9, 0, 0, 0);
        setDueDate(getLocalDateTimeString(tomorrow));
        setReminder(true);
        setWeeklyDays(new Set([tomorrow.getDay()])); // Pre-select tomorrow's day
        setMonthlyDay(tomorrow.getDate());
      }
    }
  }, [isOpen, taskToEdit, isEditing]);

  const handleToggleWeeklyDay = (dayIndex: number) => {
    setWeeklyDays(prev => {
      const newDays = new Set(prev);
      if (newDays.has(dayIndex)) {
        newDays.delete(dayIndex);
      } else {
        newDays.add(dayIndex);
      }
      return newDays;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    let recurrence: RecurrenceRule;
    switch (recurrenceType) {
      case 'weekly':
        if (weeklyDays.size === 0) {
            alert('Please select at least one day for weekly recurrence.');
            return;
        }
        recurrence = { type: 'weekly', days: Array.from(weeklyDays) };
        break;
      case 'monthly':
        recurrence = { type: 'monthly', day: monthlyDay };
        break;
      case 'daily':
        recurrence = { type: 'daily' };
        break;
      default:
        recurrence = { type: 'none' };
    }
    
    const dueDateISO = new Date(dueDate).toISOString();
    if (isEditing && taskToEdit) {
      onUpdateTask(taskToEdit.id, { title, recurrence, dueDate: dueDateISO, reminder, isCompleted: taskToEdit.isCompleted });
    } else {
      onAddTask(title, recurrence, dueDateISO, reminder);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4" onClick={onClose} role="dialog" aria-modal="true">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-6">{isEditing ? 'Edit Task' : 'Add a New Task'}</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label htmlFor="title" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Task Title
              </label>
              <input
                id="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-200"
                placeholder="e.g., Finish project report"
                required
                autoFocus
              />
            </div>

            <div className="mb-4">
              <label htmlFor="dueDate" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Due Date & Time
              </label>
              <input
                id="dueDate"
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-200"
                required
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Recurrence
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(['none', 'daily', 'weekly', 'monthly'] as RecurrenceType[]).map((rec) => (
                  <button
                    key={rec}
                    type="button"
                    onClick={() => setRecurrenceType(rec)}
                    className={`capitalize w-full py-2 text-sm font-semibold rounded-md transition-colors ${
                      recurrenceType === rec
                        ? 'bg-indigo-600 text-white shadow'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
                    }`}
                  >
                    {rec}
                  </button>
                ))}
              </div>
            </div>

            {recurrenceType === 'weekly' && (
              <div className="mb-4 p-3 bg-slate-100 dark:bg-slate-900/50 rounded-lg">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Repeat on
                </label>
                <div className="flex justify-between gap-1">
                  {WEEK_DAYS.map((day, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleToggleWeeklyDay(index)}
                      className={`w-9 h-9 text-xs font-bold rounded-full transition-colors flex items-center justify-center ${
                        weeklyDays.has(index)
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {recurrenceType === 'monthly' && (
              <div className="mb-4 p-3 bg-slate-100 dark:bg-slate-900/50 rounded-lg">
                <label htmlFor="monthlyDay" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Day of Month
                </label>
                <input
                  id="monthlyDay"
                  type="number"
                  min="1"
                  max="31"
                  value={monthlyDay}
                  onChange={(e) => setMonthlyDay(Math.max(1, Math.min(31, parseInt(e.target.value, 10) || 1)))}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-200"
                />
              </div>
            )}

            <div className="mb-6 flex items-center">
                <input
                    id="reminder"
                    type="checkbox"
                    checked={reminder}
                    onChange={(e) => setReminder(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="reminder" className="ml-2 block text-sm text-slate-800 dark:text-slate-200">
                    Set a reminder
                </label>
            </div>
            
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-600 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-violet-600 rounded-lg shadow-md hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 transition-all"
              >
                {isEditing ? 'Save Changes' : 'Add Task'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;
