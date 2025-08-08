import React, { useMemo } from 'react';
import { Expense } from '../types';

interface ExpenseListProps {
    expenses: Expense[];
    onEdit: (expense: Expense) => void;
    onDelete: (id: string) => void;
    filterByMonth?: boolean;
}

export const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, onEdit, onDelete, filterByMonth = true }) => {
    const formatCurrency = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 }).format(value);
    
    const ExpenseItem = ({ expense, onEdit, onDelete }: { expense: Expense, onEdit: (expense: Expense) => void, onDelete: (id: string) => void }) => {
        const { id, title, date, amount, category } = expense;
        const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString([], { month: 'long', day: 'numeric' });
        return ( <li className="flex items-center space-x-3 py-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-md px-2"> <div className="flex-grow"> <p className="font-medium text-slate-800 dark:text-slate-100">{title}</p> <div className="flex items-center space-x-3 text-sm"> <span className="font-semibold text-slate-500 dark:text-slate-400">{formattedDate}</span> <span className="text-xs bg-slate-200 dark:bg-slate-600 px-1.5 py-0.5 rounded">{category}</span> </div> </div> <div className="text-right"> <p className="font-bold text-lg text-slate-800 dark:text-slate-50"> -{formatCurrency(amount)} </p> </div> <div className="flex flex-col border-l border-slate-200 dark:border-slate-600 ml-2 pl-2"> <button onClick={() => onEdit(expense)} title="Edit expense" className="p-1 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 rounded-full hover:bg-slate-200 dark:hover:bg-slate-600"> <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}> <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L14.732 3.732z" /> </svg> </button> <button onClick={() => onDelete(id)} title="Delete expense" className="p-1 text-slate-500 hover:text-red-600 dark:hover:text-red-400 rounded-full hover:bg-slate-200 dark:hover:bg-slate-600"> <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}> <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /> </svg> </button> </div> </li> );
    };

    const filteredExpenses = useMemo(() => {
        const sorted = [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        if (!filterByMonth) return sorted;
        const monthStr = new Date().toISOString().slice(0, 7);
        return sorted.filter(e => e.date.startsWith(monthStr));
    }, [expenses, filterByMonth]);

    if (filteredExpenses.length === 0) { const message = filterByMonth ? "No expenses logged this month" : "No expenses have been logged yet"; const subMessage = filterByMonth ? "Click the '+' button to add an expense." : "Get started by adding your first expense."; return ( <div className="text-center py-12"> <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-16 w-16 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}> <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 0 0-2.25-2.25H15a3 3 0 1 1-6 0H5.25A2.25 2.25 0 0 0 3 12m18 0v6a2.25 2.25 0 0 1-2.25-2.25H5.25A2.25 2.25 0 0 1 3 18v-6m18 0a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 9.75v.008c0 .017.002.032.002.048m17.996 0a2.25 2.25 0 0 1-2.25-2.25H15a3 3 0 1 0-6 0H5.25A2.25 2.25 0 0 1 3 9.75v.008c0 .017.002.032.002.048" /> </svg> <h4 className="mt-4 font-semibold text-slate-700 dark:text-slate-200">{message}</h4> <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{subMessage}</p> </div> ); }
    
    return ( <ul className="space-y-1 divide-y divide-slate-100 dark:divide-slate-700/50"> {filteredExpenses.map(expense => ( <ExpenseItem key={expense.id} expense={expense} onEdit={onEdit} onDelete={onDelete} /> ))} </ul> );
};
