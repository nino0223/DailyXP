
import React from 'react';
import PlusIcon from './icons/PlusIcon';
import AppIcon from './icons/AppIcon';

interface HeaderProps {
  onAddTaskClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onAddTaskClick }) => {
  return (
    <header className="bg-white/70 dark:bg-slate-800/70 backdrop-blur-lg sticky top-0 z-10 shadow-sm">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-3">
            <AppIcon className="h-8 w-8 text-indigo-500"/>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
              DailyXP
            </h1>
          </div>
          <button
            onClick={onAddTaskClick}
            className="flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-violet-600 rounded-lg shadow-md hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 transition-all"
            aria-label="Add new task"
          >
            <PlusIcon className="h-5 w-5" />
            <span className="hidden sm:inline">Add Task</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
