import React from 'react';

interface HeaderProps {
    notificationCount: number;
    onNotificationClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ notificationCount, onNotificationClick }) => {
    return (
      <header className="bg-white/80 dark:bg-slate-800/80 shadow-sm sticky top-0 z-30 backdrop-blur-md border-b border-slate-200 dark:border-slate-700/50">
        <div className="container mx-auto max-w-4xl p-4 sm:p-6 flex justify-between items-center">
          <div className="flex items-center space-x-3">
             <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8 text-blue-500">
              <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12 18a.75.75 0 0 1-.75-.75V15.75a.75.75 0 0 1 1.5 0v1.5a.75.75 0 0 1-.75-.75ZM12 8.25a.75.75 0 0 1-.75-.75V6a.75.75 0 0 1 1.5 0v1.5a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" />
              <path d="M16.822 17.18a.75.75 0 0 1 .386 1.033 8.25 8.25 0 0 1-10.416 0 .75.75 0 1 1 1.14-.946 6.75 6.75 0 0 0 8.136 0 .75.75 0 0 1 1.033-.387Z" />
             </svg>

            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Sowdin Finance Manager
            </h1>
          </div>

          <div className="relative">
            <button
              onClick={onNotificationClick}
              className="p-2 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
              aria-label="Toggle notifications panel"
              title="Show upcoming reminders"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white ring-2 ring-white dark:ring-slate-800">
                      {notificationCount}
                  </span>
              )}
            </button>
          </div>
        </div>
      </header>
    );
};
