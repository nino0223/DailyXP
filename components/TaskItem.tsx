import React from 'react';
import { Task } from '../types';
import CheckIcon from './icons/CheckIcon';
import PencilIcon from './icons/PencilIcon';
import TrashIcon from './icons/TrashIcon';
import BellIcon from './icons/BellIcon';
import RefreshIcon from './icons/RefreshIcon';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id:string) => void;
  onEdit: (task: Task) => void;
}

const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  };
  return new Date(dateString).toLocaleString('en-US', options);
};

const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle, onDelete, onEdit }) => {
  const isPastDue = !task.isCompleted && new Date(task.dueDate) < new Date();

  return (
    <li className="flex items-center p-3 bg-white dark:bg-slate-800 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200">
      <button
        onClick={() => onToggle(task.id)}
        className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center mr-4 transition-all ${
          task.isCompleted 
            ? 'bg-indigo-500 border-indigo-500' 
            : 'border-slate-300 dark:border-slate-600 hover:border-indigo-400'
        }`}
        aria-label={task.isCompleted ? 'Mark task as incomplete' : 'Mark task as complete'}
      >
        {task.isCompleted && <CheckIcon className="w-4 h-4 text-white" />}
      </button>
      
      <div className="flex-grow">
        <span 
          className={`text-slate-800 dark:text-slate-200 transition-colors ${
            task.isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : ''
          }`}
        >
          {task.title}
        </span>
        <div className="flex items-center text-xs text-slate-500 dark:text-slate-400 mt-1 space-x-2">
            <time dateTime={task.dueDate} className={isPastDue ? 'text-red-500 font-semibold' : ''}>
              {formatDate(task.dueDate)}
            </time>
            {task.reminder && !task.isCompleted && <BellIcon className="w-3.5 h-3.5" />}
            {task.recurrence.type !== 'none' && (
              <div className="flex items-center gap-1">
                <RefreshIcon className="w-3.5 h-3.5" />
                {task.completionCount > 0 && <span>{task.completionCount}</span>}
              </div>
            )}
        </div>
      </div>

      <div className="flex items-center space-x-2 ml-4">
        <button 
          onClick={() => onEdit(task)}
          className="p-1 text-slate-400 hover:text-blue-500 transition-colors rounded-full focus:outline-none focus:ring-2 focus:ring-blue-400"
          aria-label="Edit task"
        >
          <PencilIcon className="w-5 h-5" />
        </button>
        <button 
          onClick={() => onDelete(task.id)}
          className="p-1 text-slate-400 hover:text-red-500 transition-colors rounded-full focus:outline-none focus:ring-2 focus:ring-red-400"
          aria-label="Delete task"
        >
          <TrashIcon className="w-5 h-5" />
        </button>
      </div>
    </li>
  );
};

export default TaskItem;
