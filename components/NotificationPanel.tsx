import React from 'react';
import { Reminder } from '../types';

interface NotificationPanelProps {
    reminders: Reminder[];
    onClose: () => void;
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({ reminders, onClose }) => {
    const formatDueDate = (dueDate: string) => {
        const date = new Date(dueDate);
        const now = new Date();
        
        const dateDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const nowDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        const diffTime = dateDay.getTime() - nowDay.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return `Due today at ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
        if (diffDays === 1) return `Due tomorrow at ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
        if (diffDays > 1 && diffDays <= 7) return `Due in ${diffDays} days`;
        
        return `Due on ${date.toLocaleDateString()}`;
    };

    return (
        <div 
            className="fixed top-20 left-1/2 -translate-x-1/2 w-[90vw] max-w-md z-50"
            onClick={e => e.stopPropagation()}
        >
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-2xl border border-slate-200 dark:border-slate-700 max-h-[70vh] flex flex-col">
                <div className="p-3 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center sticky top-0 bg-slate-50 dark:bg-slate-800/80 backdrop-blur-sm rounded-t-lg">
                    <h3 className="font-semibold text-slate-800 dark:text-slate-100">Upcoming Reminders (7 Days)</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" aria-label="Close notifications panel">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
                <div className="overflow-y-auto">
                    {reminders.length > 0 ? (
                        <ul>
                            {reminders.map(reminder => (
                                <li key={reminder.id} className="p-4 border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors last:border-b-0">
                                    <p className="font-medium text-sm text-slate-800 dark:text-slate-200">{reminder.title}</p>
                                    <p className="text-xs text-blue-500 dark:text-blue-400 font-semibold mt-1">{formatDueDate(reminder.dueDate)}</p>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="p-8 text-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0M3.124 7.5A8.969 8.969 0 015.292 3m13.416 0a8.969 8.969 0 012.168 4.5" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75" />
                            </svg>
                            <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-300">No upcoming reminders</p>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">You're all clear for the next 7 days.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
