import React from 'react';
import { Reminder, Expense } from '../types';
import { ReminderList } from './ReminderList';
import { ExpenseList } from './ExpenseList';

interface ItemListModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    type: 'reminder' | 'expense' | null;
    reminders: Reminder[];
    expenses: Expense[];
    onEditItem: (item: Reminder | Expense) => void;
    onDeleteItem: (id: string, type: 'reminder' | 'expense') => void;
    onToggleReminderComplete: (id: string) => void;
}

export const ItemListModal: React.FC<ItemListModalProps> = ({ isOpen, onClose, title, type, reminders, expenses, onEditItem, onDeleteItem, onToggleReminderComplete }) => {
    if (!isOpen) return null;
    const handleDeleteReminder = (id: string) => onDeleteItem(id, 'reminder');
    const handleDeleteExpense = (id: string) => onDeleteItem(id, 'expense');

    return (
      <div className="fixed inset-0 bg-black bg-opacity-60 dark:bg-opacity-70 z-50 flex justify-center items-center p-4" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="itemListModalTitle">
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
          <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-700 sticky top-0 bg-white dark:bg-slate-800 z-10">
            <h2 id="itemListModalTitle" className="text-xl font-bold text-slate-900 dark:text-white">{title}</h2>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" aria-label="Close modal">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          <div className="overflow-y-auto p-4">
            {type === 'reminder' ? ( <ReminderList reminders={reminders} totalRemindersCount={reminders.length} onEdit={(item) => onEditItem(item)} onDelete={handleDeleteReminder} onToggleComplete={onToggleReminderComplete} /> ) : ( <ExpenseList expenses={expenses} onEdit={(item) => onEditItem(item)} onDelete={handleDeleteExpense} filterByMonth={false} /> )}
          </div>
        </div>
      </div>
    );
};
