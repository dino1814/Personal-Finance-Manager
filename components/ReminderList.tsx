import React from 'react';
import { Reminder, ReminderCategory } from '../types';

interface ReminderListProps {
    reminders: Reminder[];
    totalRemindersCount: number;
    onEdit: (reminder: Reminder) => void;
    onDelete: (id: string) => void;
    onToggleComplete: (id: string) => void;
}

export const ReminderList: React.FC<ReminderListProps> = ({ reminders, totalRemindersCount, onEdit, onDelete, onToggleComplete }) => {
    const formatCurrency = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(value);

    const CategoryIcon = ({ category, className = "h-6 w-6" }: { category: ReminderCategory, className?: string }) => {
        const icons: Record<ReminderCategory, JSX.Element> = {
            [ReminderCategory.Bill]: <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />,
            [ReminderCategory.Payment]: <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />,
            [ReminderCategory.Subscription]: <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />,
            [ReminderCategory.Renewal]: <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />,
            [ReminderCategory.Meeting]: <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />,
            [ReminderCategory.Appointment]: <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />,
            [ReminderCategory.Other]: <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z" />,
        };
        return ( <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>{icons[category]}</svg> );
    }

    const ReminderItem = ({ reminder, onEdit, onDelete, onToggleComplete }: { reminder: Reminder, onEdit: (reminder: Reminder) => void, onDelete: (id: string) => void, onToggleComplete: (id: string) => void }) => {
        const { id, title, category, dueDate, isCompleted, amount } = reminder;
        const formattedDate = new Date(dueDate).toLocaleString([], { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        const isPastDue = !isCompleted && new Date(dueDate).getTime() < Date.now();
        return (
          <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 flex items-start space-x-4 transition-all duration-300 ${isCompleted ? 'opacity-60' : ''} ${isPastDue ? 'border-l-4 border-red-500' : 'border-l-4 border-blue-500'}`}>
             <div className="flex-shrink-0 pt-1">
              <input type="checkbox" checked={isCompleted} onChange={() => onToggleComplete(id)} className="form-checkbox h-5 w-5 text-blue-600 rounded-md focus:ring-blue-500 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 dark:focus:ring-offset-slate-800 cursor-pointer" aria-label={`Mark ${title} as ${isCompleted ? 'incomplete' : 'complete'}`}/>
             </div>
            <div className="flex-shrink-0"> <CategoryIcon category={category} className="h-8 w-8 text-slate-500 dark:text-slate-400" /> </div>
            <div className="flex-grow">
              <h3 className={`font-semibold ${isCompleted ? 'line-through' : ''} text-slate-800 dark:text-slate-100`}>{title}</h3>
              <div className="flex items-center space-x-3 mt-1">
                  <p className="text-sm text-slate-500 dark:text-slate-400">{category}</p>
                  {amount != null && ( <p className="text-sm font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded-md"> {formatCurrency(amount)} </p> )}
                  {isPastDue && <span className="text-xs font-medium text-white bg-red-500 px-2 py-0.5 rounded-full">Past Due</span>}
              </div>
              <p className={`mt-2 text-sm ${isPastDue ? 'text-red-500 font-medium' : 'text-slate-500 dark:text-slate-400'}`}>{formattedDate}</p>
            </div>
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
              <button onClick={() => onEdit(reminder)} title="Edit reminder" className="p-2 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" aria-label="Edit reminder"> <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}> <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L14.732 3.732z" /> </svg> </button>
              <button onClick={() => onDelete(id)} title="Delete reminder" className="p-2 text-slate-500 hover:text-red-600 dark:hover:text-red-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors" aria-label="Delete reminder"> <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}> <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /> </svg> </button>
            </div>
          </div>
        );
    };
      
    const sortedReminders = [...reminders].sort((a, b) => {
      if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    });

    if (sortedReminders.length === 0) {
      if (totalRemindersCount === 0) {
        return ( <div className="text-center py-16 px-6 bg-white dark:bg-slate-800 rounded-lg shadow-sm"> <svg className="mx-auto h-20 w-20 text-slate-400 dark:text-slate-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1" stroke="currentColor"> <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 9.75v6.75a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V9.75m19.5 0a2.25 2.25 0 0 0-2.25-2.25H3.75a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 11.91a2.25 2.25 0 0 1-1.07-1.916V9.75" /> <path strokeLinecap="round" strokeLinejoin="round" d="m9.75 9.75 4.5 2.25m-4.5-2.25L5.25 7.5" /> </svg> <h3 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">All Clear!</h3> <p className="mt-2 text-base text-slate-500 dark:text-slate-400">You have no reminders. Ready to add one?</p> <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Click the '+' button to get started.</p> </div> );
      } else {
        return ( <div className="text-center py-16 px-6 bg-white dark:bg-slate-800 rounded-lg shadow-sm"> <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-20 w-20 text-slate-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1"> <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /> </svg> <h3 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">No Reminders Found</h3> <p className="mt-2 text-base text-slate-500 dark:text-slate-400">Try adjusting your search or filter to find what you're looking for.</p> </div> );
      }
    }
    return ( <div className="space-y-4"> {sortedReminders.map(reminder => ( <ReminderItem key={reminder.id} reminder={reminder} onEdit={onEdit} onDelete={onDelete} onToggleComplete={onToggleComplete} /> ))} </div> );
};
