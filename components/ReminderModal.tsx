import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Reminder, Expense, ReminderCategory, ExpenseCategory } from '../types';

interface ReminderModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (itemData: Omit<Reminder, 'id' | 'isCompleted'> | Omit<Expense, 'id'>, type: 'reminder' | 'expense') => void;
    existingItem: Reminder | Expense | null;
}

export const ReminderModal: React.FC<ReminderModalProps> = ({ isOpen, onClose, onSave, existingItem }) => {
    const [activeTab, setActiveTab] = useState('reminder');
    
    // Reminder state
    const [r_title, setR_Title] = useState('');
    const [r_category, setR_Category] = useState<ReminderCategory>(ReminderCategory.Bill);
    const [r_dueDate, setR_DueDate] = useState('');
    const [r_amount, setR_Amount] = useState('');
    const [naturalInput, setNaturalInput] = useState('');
    const [isParsing, setIsParsing] = useState(false);
    
    // Expense state
    const [e_title, setE_Title] = useState('');
    const [e_category, setE_Category] = useState<ExpenseCategory>(ExpenseCategory.Food);
    const [e_date, setE_Date] = useState('');
    const [e_amount, setE_Amount] = useState('');
    
    const [error, setError] = useState<string | null>(null);

    const ai = useMemo(() => new GoogleGenAI({ apiKey: process.env.API_KEY }), []);

    const reminderSchema = {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING, description: "A concise title for the reminder (e.g., 'Pay electricity bill')." },
            category: { type: Type.STRING, description: "The category of the reminder.", enum: Object.values(ReminderCategory) },
            dueDate: { type: Type.STRING, description: "The due date and time in YYYY-MM-DDTHH:MM format. Convert relative dates like 'tomorrow' or 'next Tuesday at 5pm' to this absolute format." },
            amount: { type: Type.NUMBER, description: "The monetary amount associated with the reminder, if applicable. Omit if not specified." },
        },
        required: ["title", "category", "dueDate"],
    };
    
    const getLocalDate = (isoString?: string) => {
        const date = isoString ? new Date(isoString) : new Date();
        date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
        return date;
    }

    const resetState = useCallback(() => {
        const initialTab = existingItem && 'date' in existingItem ? 'expense' : 'reminder';
        setActiveTab(initialTab);
        setError(null);
        setNaturalInput('');

        const reminder = existingItem && 'dueDate' in existingItem ? existingItem as Reminder : null;
        setR_Title(reminder?.title || '');
        setR_Category(reminder?.category || ReminderCategory.Bill);
        setR_DueDate(reminder?.dueDate ? getLocalDate(reminder.dueDate).toISOString().slice(0, 16) : getLocalDate().toISOString().slice(0, 16));
        setR_Amount(reminder?.amount?.toString() || '');

        const expense = existingItem && 'date' in existingItem ? existingItem as Expense : null;
        setE_Title(expense?.title || '');
        setE_Category(expense?.category || ExpenseCategory.Food);
        setE_Date(expense?.date || new Date().toISOString().slice(0, 10));
        setE_Amount(expense?.amount?.toString() || '');
    }, [existingItem]);

    useEffect(() => {
        if (isOpen) resetState();
    }, [isOpen, resetState]);

    const handleGeminiParse = async () => {
        if (!naturalInput) return;
        setIsParsing(true);
        setError(null);
        try {
            const prompt = `Parse the following reminder request and extract the details. The current date is ${new Date().toISOString()}. User request: "${naturalInput}"`;
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: { responseMimeType: "application/json", responseSchema: reminderSchema },
            });
            const parsedData = JSON.parse(response.text);
            if (parsedData.title) setR_Title(parsedData.title);
            if (parsedData.category) setR_Category(parsedData.category);
            if (parsedData.dueDate) setR_DueDate(parsedData.dueDate.substring(0, 16));
            if (parsedData.amount) setR_Amount(parsedData.amount.toString());
        } catch (e) {
            console.error("Gemini API error:", e);
            setError("Sorry, I couldn't understand that. Please try filling the form manually.");
        } finally {
            setIsParsing(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (activeTab === 'reminder') {
            if (!r_title || !r_dueDate) {
                setError("Title and Due Date are required for reminders.");
                return;
            }
            onSave({ title: r_title, category: r_category, dueDate: r_dueDate, amount: r_amount ? parseFloat(r_amount) : undefined }, 'reminder');
        } else {
            if (!e_title || !e_date || !e_amount) {
                setError("Title, Date, and Amount are required for expenses.");
                return;
            }
            onSave({ title: e_title, category: e_category, date: e_date, amount: parseFloat(e_amount) }, 'expense');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 dark:bg-opacity-70 z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 w-full max-w-md max-h-full overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">{existingItem ? 'Edit' : 'Add New'}</h2>
                        <div className="mt-2 border border-slate-300 dark:border-slate-600 rounded-lg p-0.5 inline-flex bg-slate-100 dark:bg-slate-700">
                           <button onClick={() => setActiveTab('reminder')} className={`px-3 py-1 text-sm rounded-md transition-colors ${activeTab === 'reminder' ? 'bg-white dark:bg-slate-600 shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>Reminder</button>
                           <button onClick={() => setActiveTab('expense')} className={`px-3 py-1 text-sm rounded-md transition-colors ${activeTab === 'expense' ? 'bg-white dark:bg-slate-600 shadow-sm' : 'text-slate-600 dark:text-slate-300'}`}>Expense</button>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200" aria-label="Close modal">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    {activeTab === 'reminder' && (
                        <div className="space-y-5">
                           <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg">
                                <label htmlFor="natural-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Create with AI</label>
                                <div className="flex space-x-2">
                                    <input id="natural-input" type="text" value={naturalInput} onChange={(e) => setNaturalInput(e.target.value)} onKeyDown={(e) => {if(e.key === 'Enter') { e.preventDefault(); handleGeminiParse()}}} placeholder="e.g., Pay rent ₹50000 next Friday" className="flex-grow form-input w-full rounded-md dark:bg-slate-700" disabled={isParsing} />
                                    <button type="button" onClick={handleGeminiParse} disabled={isParsing || !naturalInput} className="bg-blue-600 text-white px-3 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center">{isParsing ? '...' : 'Parse'}</button>
                                </div>
                            </div>
                            <div className="relative my-2"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-300 dark:border-slate-600"></div></div><div className="relative flex justify-center"><span className="bg-white dark:bg-slate-800 px-2 text-sm text-slate-500">OR</span></div></div>
                            <div>
                                <label htmlFor="r-title" className="block text-sm font-medium">Title</label>
                                <input id="r-title" type="text" value={r_title} onChange={(e) => setR_Title(e.target.value)} required className="mt-2 form-input w-full rounded-md dark:bg-slate-700" />
                            </div>
                            <div>
                                <label htmlFor="r-category" className="block text-sm font-medium">Category</label>
                                <select id="r-category" value={r_category} onChange={(e) => setR_Category(e.target.value as ReminderCategory)} required className="mt-2 form-select w-full rounded-md dark:bg-slate-700">
                                    {Object.values(ReminderCategory).map(cat => ( <option key={cat} value={cat}>{cat}</option>))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="r-amount" className="block text-sm font-medium">Amount (₹) <span className="text-xs font-normal text-slate-500">(Optional)</span></label>
                                <input id="r-amount" type="number" value={r_amount} onChange={(e) => setR_Amount(e.target.value)} placeholder="e.g. 99.99" step="0.01" className="mt-2 form-input w-full rounded-md dark:bg-slate-700" />
                            </div>
                            <div>
                                <label htmlFor="r-due-date" className="block text-sm font-medium">Due Date & Time</label>
                                <input id="r-due-date" type="datetime-local" value={r_dueDate} onChange={(e) => setR_DueDate(e.target.value)} required className="mt-2 form-input w-full rounded-md dark:bg-slate-700" />
                            </div>
                        </div>
                    )}
                    {activeTab === 'expense' && (
                         <div className="space-y-5 pt-4">
                            <div>
                                <label htmlFor="e-title" className="block text-sm font-medium">Expense Title</label>
                                <input id="e-title" type="text" value={e_title} onChange={(e) => setE_Title(e.target.value)} required className="mt-2 form-input w-full rounded-md dark:bg-slate-700" placeholder="e.g., Coffee with friend" />
                            </div>
                             <div>
                                <label htmlFor="e-amount" className="block text-sm font-medium">Amount (₹)</label>
                                <input id="e-amount" type="number" value={e_amount} onChange={(e) => setE_Amount(e.target.value)} required placeholder="e.g. 15.50" step="0.01" className="mt-2 form-input w-full rounded-md dark:bg-slate-700" />
                            </div>
                            <div>
                                <label htmlFor="e-category" className="block text-sm font-medium">Category</label>
                                <select id="e-category" value={e_category} onChange={(e) => setE_Category(e.target.value as ExpenseCategory)} required className="mt-2 form-select w-full rounded-md dark:bg-slate-700">
                                    {Object.values(ExpenseCategory).map(cat => ( <option key={cat} value={cat}>{cat}</option>))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="e-date" className="block text-sm font-medium">Date</label>
                                <input id="e-date" type="date" value={e_date} onChange={(e) => setE_Date(e.target.value)} required className="mt-2 form-input w-full rounded-md dark:bg-slate-700" />
                            </div>
                        </div>
                    )}
                    {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
                    <div className="flex justify-end space-x-3 pt-6">
                        <button type="button" onClick={onClose} className="bg-slate-200 dark:bg-slate-600 text-slate-800 dark:text-slate-100 px-4 py-2 rounded-md hover:bg-slate-300 dark:hover:bg-slate-500">Cancel</button>
                        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">Save</button>
                    </div>
                </form>
            </div>
        </div>
    );
};
