import React from 'react';
import { User } from '../types';
import UserIcon from './icons/UserIcon';

interface ProfileBarProps {
  user: User;
  xpForNextLevel: number;
}

const ProfileBar: React.FC<ProfileBarProps> = ({ user, xpForNextLevel }) => {
  const xpPercentage = xpForNextLevel > 0 ? (user.xp / xpForNextLevel) * 100 : 0;

  return (
    <footer className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-lg border-t border-slate-200 dark:border-slate-700 z-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-20">
          <div className="relative flex-shrink-0">
            {user.avatar ? (
              <img src={user.avatar} alt="User Avatar" className="w-14 h-14 rounded-full object-cover shadow-md" />
            ) : (
              <div className="w-14 h-14 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-400 dark:text-slate-500 shadow-md">
                  <UserIcon className="w-10 h-10" />
              </div>
            )}
            <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center text-white text-xs font-bold border-2 border-white dark:border-slate-800">
              {user.level}
            </div>
          </div>
          <div className="flex-grow ml-4">
            <span className="font-bold text-slate-800 dark:text-slate-100 text-lg">{user.name}</span>
            <div className="mt-1">
              <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-violet-500 h-2.5 rounded-full transition-all duration-500" 
                  style={{ width: `${xpPercentage}%` }}
                ></div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 text-right mt-1">
                {user.xp} / {xpForNextLevel} XP
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default ProfileBar;
