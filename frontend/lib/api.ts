import Constants from 'expo-constants';
import type {
  Message, CategoryCount, ExpenseSummary, Preferences, Category,
} from './types';

/**
 * API base — override via app config `extra.apiBase` or EXPO_PUBLIC_API_BASE.
 * Defaults to localhost:8000 for `expo start --web`.
 */
const API_BASE: string =
  (Constants.expoConfig?.extra?.apiBase as string | undefined) ??
  process.env.EXPO_PUBLIC_API_BASE ??
  'http://localhost:8000';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  listMessages: (params: { category?: Category | 'all'; q?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.category && params.category !== 'all') qs.set('category', params.category);
    if (params.q) qs.set('q', params.q);
    const suffix = qs.toString() ? `?${qs}` : '';
    return request<Message[]>(`/messages${suffix}`);
  },
  counts: () => request<CategoryCount[]>('/messages/counts'),
  getMessage: (id: string) => request<Message>(`/messages/${id}`),
  markRead: (id: string) =>
    request<Message>(`/messages/${id}/read`, { method: 'POST' }),
  reply: (id: string, body: string) =>
    request<Message>(`/messages/${id}/reply`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    }),
  deleteMessage: (id: string) =>
    request<void>(`/messages/${id}`, { method: 'DELETE' }),
  cleanupOtp: () =>
    request<{ deleted: number; retention_days: number }>(
      '/messages/cleanup-otp',
      { method: 'POST' },
    ),
  expenseSummary: (month?: string) => {
    const qs = month ? `?month=${month}` : '';
    return request<ExpenseSummary>(`/expenses/summary${qs}`);
  },
  expenseTransactions: (expense_category?: string, month?: string) => {
    const qs = new URLSearchParams();
    if (expense_category) qs.set('expense_category', expense_category);
    if (month) qs.set('month', month);
    const suffix = qs.toString() ? `?${qs}` : '';
    return request<Message[]>(`/expenses/transactions${suffix}`);
  },
  prefs: () => request<Preferences>('/preferences'),
  setPrefs: (p: Preferences) =>
    request<Preferences>('/preferences', {
      method: 'PUT',
      body: JSON.stringify(p),
    }),
  reseed: () => request<{ inserted: number }>('/admin/seed', { method: 'POST' }),
};

export const apiBase = API_BASE;
