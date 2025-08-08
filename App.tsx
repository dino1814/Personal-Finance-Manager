import React, { useState, useEffect, useCallback } from 'react';
import { Reminder, Expense } from './types';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { TopRemindersList } from './components/TopRemindersList';
import { ExpenseList } from './components/ExpenseList';
import { AddReminderButton } from './components/AddReminderButton';
import { ReminderModal } from './components/ReminderModal';
import { NotificationPanel } from './components/NotificationPanel';
import { ItemListModal } from './components/Controls';

export const App: React.FC = () => {
    const [reminders, setReminders] = useState<Reminder[]>([]);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<Reminder | Expense | null>(null);
    const [isNotificationPanelOpen, setIsNotificationPanelOpen] = useState(false);
    const [upcomingReminders, setUpcomingReminders] = useState<Reminder[]>([]);
    const [listModalState, setListModalState] = useState({ isOpen: false, type: null as 'reminder' | 'expense' | null, title: '' });

    useEffect(() => { try { const storedReminders = localStorage.getItem('reminders'); if (storedReminders) setReminders(JSON.parse(storedReminders)); const storedExpenses = localStorage.getItem('expenses'); if (storedExpenses) setExpenses(JSON.parse(storedExpenses)); } catch (error) { console.error("Failed to load data from localStorage", error); } }, []);
    useEffect(() => { try { localStorage.setItem('reminders', JSON.stringify(reminders)); } catch (error) { console.error("Failed to save reminders to localStorage", error); } }, [reminders]);
    useEffect(() => { try { localStorage.setItem('expenses', JSON.stringify(expenses)); } catch (error) { console.error("Failed to save expenses to localStorage", error); } }, [expenses]);
    
    useEffect(() => { if ('Notification' in window && Notification.permission === 'default') { Notification.requestPermission(); } }, []);

    useEffect(() => {
        const checkNotifications = () => {
            if (!('Notification' in window) || Notification.permission !== 'granted') return;
            const now = new Date();
            const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
            
            const upcoming = reminders.filter(r => {
                const dueDate = new Date(r.dueDate);
                return !r.isCompleted && dueDate > now && dueDate <= sevenDaysFromNow;
            });
            setUpcomingReminders(upcoming.sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()));

            upcoming.forEach(r => {
                const todayStr = new Date().toISOString().split('T')[0];
                const lastNotifiedDate = r.lastNotified ? new Date(r.lastNotified).toISOString().split('T')[0] : null;
                if (lastNotifiedDate !== todayStr) {
                    const dueDate = new Date(r.dueDate);
                    new Notification('Upcoming Reminder', { body: `${r.title} is due on ${dueDate.toLocaleDateString()}.`, tag: r.id, });
                    setReminders(prev => prev.map(rem => rem.id === r.id ? { ...rem, lastNotified: new Date().toISOString() } : rem));
                }
            });
        };
        const intervalId = setInterval(checkNotifications, 60 * 1000);
        checkNotifications();
        return () => clearInterval(intervalId);
    }, [reminders]);
    
    const handleOpenModal = useCallback((item: Reminder | Expense | null = null) => { setEditingItem(item); setIsModalOpen(true); }, []);
    const handleCloseModal = useCallback(() => { setIsModalOpen(false); setEditingItem(null); }, []);
    
    const handleSaveItem = useCallback((itemData: Omit<Reminder, 'id' | 'isCompleted'> | Omit<Expense, 'id'>, type: 'reminder' | 'expense') => {
        if (type === 'reminder') {
            const reminderData = itemData as Omit<Reminder, 'id' | 'isCompleted'>;
            if (editingItem && 'dueDate' in editingItem) {
                setReminders(prev => prev.map(r => r.id === editingItem.id ? { ...r, ...reminderData } : r));
            } else {
                setReminders(prev => [...prev, { ...reminderData, id: Date.now().toString(), isCompleted: false }]);
            }
        } else {
            const expenseData = itemData as Omit<Expense, 'id'>;
            if (editingItem && 'date' in editingItem) {
                setExpenses(prev => prev.map(e => e.id === editingItem.id ? { ...e, ...expenseData } : e));
            } else {
                setExpenses(prev => [...prev, { ...expenseData, id: Date.now().toString() }]);
            }
        }
        handleCloseModal();
    }, [editingItem, handleCloseModal]);

    const deleteReminder = useCallback((id: string) => { setReminders(prev => prev.filter(r => r.id !== id)); }, []);
    const deleteExpense = useCallback((id: string) => { setExpenses(prev => prev.filter(e => e.id !== id)); }, []);
    const handleDeleteItem = useCallback((id: string, type: 'reminder' | 'expense') => {
        if (type === 'reminder') {
            deleteReminder(id);
        } else {
            deleteExpense(id);
        }
    }, [deleteReminder, deleteExpense]);
    
    const toggleReminderComplete = useCallback((id: string) => { setReminders(prev => prev.map(r => r.id === id ? { ...r, isCompleted: !r.isCompleted } : r )); }, []);
    
    const handleViewAllReminders = useCallback(() => { setListModalState({ isOpen: true, type: 'reminder', title: 'All Reminders' }); }, []);
    const handleViewAllExpenses = useCallback(() => { setListModalState({ isOpen: true, type: 'expense', title: 'All Expenses' }); }, []);
    const handleCloseListModal = useCallback(() => { setListModalState({ isOpen: false, type: null, title: '' }); }, []);
    
    return (
      <div className="min-h-screen font-sans text-slate-800 dark:text-slate-200 transition-colors duration-500">
        <Header notificationCount={upcomingReminders.length} onNotificationClick={() => setIsNotificationPanelOpen(prev => !prev)} />
         {isNotificationPanelOpen && ( <div className="fixed inset-0 bg-black/30 dark:bg-black/50 z-40" onClick={() => setIsNotificationPanelOpen(false)} aria-hidden="true"></div> )}
         {isNotificationPanelOpen && ( <NotificationPanel reminders={upcomingReminders} onClose={() => setIsNotificationPanelOpen(false)} /> )}
        <main className="container mx-auto max-w-5xl p-4 sm:p-6">
          <Dashboard reminders={reminders} expenses={expenses} onViewAllReminders={handleViewAllReminders} onViewAllSpendings={handleViewAllExpenses} />
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 sm:p-6 min-h-[400px]">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Top 5 Unpaid Reminders</h3>
                <TopRemindersList reminders={reminders} onEdit={(reminder) => handleOpenModal(reminder)} onToggleComplete={toggleReminderComplete} />
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-4 sm:p-6 min-h-[400px]">
               <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">This Month's Expenses</h3>
               <ExpenseList expenses={expenses} onEdit={(expense) => handleOpenModal(expense)} onDelete={deleteExpense} />
            </div>
          </div>
        </main>
        <AddReminderButton onClick={() => handleOpenModal()} />
        {isModalOpen && ( <ReminderModal isOpen={isModalOpen} onClose={handleCloseModal} onSave={handleSaveItem} existingItem={editingItem} /> )}
        <ItemListModal isOpen={listModalState.isOpen} onClose={handleCloseListModal} title={listModalState.title} type={listModalState.type} reminders={reminders} expenses={expenses} onEditItem={handleOpenModal} onDeleteItem={handleDeleteItem} onToggleReminderComplete={toggleReminderComplete} />
      </div>
    );
};
