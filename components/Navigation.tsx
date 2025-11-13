import React from 'react';
import CalendarIcon from './icons/CalendarIcon';
import SunIcon from './icons/SunIcon';
import CalendarDaysIcon from './icons/CalendarDaysIcon';
import CalendarMonthIcon from './icons/CalendarMonthIcon';

export type View = 'today' | 'daily' | 'weekly' | 'monthly';

interface NavigationProps {
  activeView: View;
  setActiveView: (view: View) => void;
}

const navItems: { view: View; label: string; icon: React.FC<{className?: string}> }[] = [
  { view: 'today', label: 'Today', icon: CalendarIcon },
  { view: 'daily', label: 'Daily', icon: SunIcon },
  { view: 'weekly', label: 'Weekly', icon: CalendarDaysIcon },
  { view: 'monthly', label: 'Monthly', icon: CalendarMonthIcon },
];

const Navigation: React.FC<NavigationProps> = ({ activeView, setActiveView }) => {
  return (
    <nav className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center sm:justify-start -mb-px space-x-4 sm:space-x-8" role="tablist">
          {navItems.map(({ view, label, icon: Icon }) => (
            <button
              key={view}
              onClick={() => setActiveView(view)}
              className={`flex items-center gap-2 px-1 py-3 text-sm font-medium border-b-2 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400 rounded-t-sm ${
                activeView === view
                  ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:border-slate-300 dark:hover:border-slate-500'
              }`}
              role="tab"
              aria-selected={activeView === view}
            >
              <Icon className="w-5 h-5" />
              <span className="capitalize">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
