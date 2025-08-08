import React, { useMemo } from 'react';
import { Reminder } from '../types';

interface TopRemindersListProps {
    reminders: Reminder[];
    onEdit: (reminder: Reminder) => void;
    onToggleComplete: (id: string) => void;
}

export const TopRemindersList: React.FC<TopRemindersListProps> = ({ reminders, onEdit, onToggleComplete }) => {
    const formatCurrency = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(value);
    
    const ReminderItem = ({ reminder, onEdit, onToggleComplete }: { reminder: Reminder, onEdit: (reminder: Reminder) => void, onToggleComplete: (id: string) => void }) => {
        const { id, title, dueDate, isCompleted, amount } = reminder;
        const formattedDate = new Date(dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' });
        const isPastDue = !isCompleted && new Date(dueDate).getTime() < Date.now();
        return ( <li className="flex items-center space-x-3 py-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-md px-2"> <input type="checkbox" checked={isCompleted} onChange={() => onToggleComplete(id)} className="form-checkbox h-5 w-5 text-blue-600 rounded-md focus:ring-blue-500 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 cursor-pointer flex-shrink-0" aria-label={`Mark ${title} as complete`} /> <div className="flex-grow"> <p className={`font-medium text-slate-800 dark:text-slate-100 ${isCompleted ? 'line-through' : ''}`}>{title}</p> <div className="flex items-center space-x-2 text-sm"> <span className={`font-semibold ${isPastDue ? 'text-red-500' : 'text-slate-500 dark:text-slate-400'}`}>{formattedDate}</span> {amount != null && ( <span className="text-blue-600 dark:text-blue-400 font-bold">{formatCurrency(amount)}</span> )} </div> </div> <button onClick={() => onEdit(reminder)} title="Edit reminder" className="p-1.5 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 rounded-full hover:bg-slate-200 dark:hover:bg-slate-600"> <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}> <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L14.732 3.732z" /> </svg> </button> </li> );
    };

    const topReminders = useMemo(() => { return [...reminders].filter(r => !r.isCompleted && r.amount != null).sort((a, b) => (b.amount ?? 0) - (a.amount ?? 0)).slice(0, 5); }, [reminders]);
    
    if (topReminders.length === 0) { return ( <div className="text-center py-12"> <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}> <path strokeLinecap="round" strokeLinejoin="round" d="M5 19a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4l2 2h4a2 2 0 0 1 2 2v1M5 19h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2Z" /> </svg> <h4 className="mt-4 font-semibold text-slate-700 dark:text-slate-200">No unpaid reminders with an amount</h4> <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Add a bill or payment to see it here.</p> </div> ); }
    
    return ( <ul className="space-y-1 divide-y divide-slate-100 dark:divide-slate-700/50"> {topReminders.map(reminder => ( <ReminderItem key={reminder.id} reminder={reminder} onEdit={onEdit} onToggleComplete={onToggleComplete} /> ))} </ul> );
};
