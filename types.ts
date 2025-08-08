export const ReminderCategory = {
    Bill: 'Bill',
    Payment: 'Payment',
    Subscription: 'Subscription',
    Renewal: 'Renewal',
    Meeting: 'Meeting',
    Appointment: 'Appointment',
    Other: 'Other',
} as const;
export type ReminderCategory = typeof ReminderCategory[keyof typeof ReminderCategory];

export const ExpenseCategory = {
    Food: 'Food',
    Groceries: 'Groceries',
    Utilities: 'Utilities',
    Transport: 'Transport',
    Entertainment: 'Entertainment',
    Health: 'Health',
    Shopping: 'Shopping',
    Other: 'Other',
} as const;
export type ExpenseCategory = typeof ExpenseCategory[keyof typeof ExpenseCategory];

export interface Reminder {
    id: string;
    title: string;
    category: ReminderCategory;
    dueDate: string; // ISO string
    amount?: number;
    isCompleted: boolean;
    lastNotified?: string;
}

export interface Expense {
    id: string;
    title: string;
    category: ExpenseCategory;
    date: string; // YYYY-MM-DD
    amount: number;
}
