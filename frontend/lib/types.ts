export type Category = 'otp' | 'transaction' | 'marketing' | 'personal';

export type ExpenseCategory =
  | 'Grocery'
  | 'Dining'
  | 'Travel'
  | 'Utilities'
  | 'Retail'
  | 'Entertainment'
  | 'Bills'
  | 'Other';

export interface Message {
  id: string;
  sender: string;
  body: string;
  timestamp: string; // ISO
  read: boolean;
  category: Category;
  otp_code?: string | null;
  amount?: number | null;
  currency?: string | null;
  merchant?: string | null;
  expense_category?: ExpenseCategory | null;
  direction?: 'debit' | 'credit' | null;
}

export interface CategoryCount {
  category: string;
  count: number;
  unread: number;
}

export interface CategoryTotal {
  category: string;
  total: number;
  count: number;
}

export interface ExpenseSummary {
  month: string;
  total: number;
  transactions: number;
  by_category: CategoryTotal[];
}

export interface Preferences {
  auto_delete_otp: boolean;
  smart_categorization: boolean;
  rich_notifications: boolean;
  otp_retention_days: number;
}
