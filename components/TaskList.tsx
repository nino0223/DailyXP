import React from 'react';
import { Task } from '../types';
import TaskItem from './TaskItem';

interface TaskListProps {
  title: string;
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id:string) => void;
  onEdit: (task: Task) => void;
}

const TaskList: React.FC<TaskListProps> = ({ title, tasks, onToggle, onDelete, onEdit }) => {
  return (
    <div className="bg-slate-100 dark:bg-slate-800/50 p-4 sm:p-6 rounded-xl shadow-inner">
      <h2 className="text-xl font-bold text-blue-600 dark:text-blue-400 mb-4">{title}</h2>
      {tasks.length > 0 ? (
        <ul className="space-y-3">
          {tasks.map(task => (
            <TaskItem 
              key={task.id} 
              task={task} 
              onToggle={onToggle} 
              onDelete={onDelete}
              onEdit={onEdit}
            />
          ))}
        </ul>
      ) : (
        <p className="text-center text-slate-500 dark:text-slate-400 py-4">No tasks in this category.</p>
      )}
    </div>
  );
};

export default TaskList;
