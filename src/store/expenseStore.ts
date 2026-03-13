import { create } from 'zustand';
import { Expense, ExchangeRate } from '../types';
import { saveExpenses, loadExpenses, saveExchangeRates, loadExchangeRates } from '../utils/storage';

let idCounter = 0;
const uid = () => `${Date.now()}_${++idCounter}_${Math.random().toString(36).slice(2, 7)}`;

interface ExpenseState {
  expenses: Expense[];
  exchangeRates: ExchangeRate[];
  isLoading: boolean;
}

interface ExpenseActions {
  loadData: () => Promise<void>;
  addExpense: (data: Omit<Expense, 'id' | 'createdAt'>) => void;
  updateExpense: (id: string, patch: Partial<Omit<Expense, 'id' | 'groupId' | 'createdAt'>>) => void;
  deleteExpense: (id: string) => void;
  deleteExpensesByGroupId: (groupId: string) => void;
  setExchangeRate: (groupId: string, from: string, to: string, rate: number) => void;
}

export const useExpenseStore = create<ExpenseState & ExpenseActions>((set, get) => ({
  expenses: [],
  exchangeRates: [],
  isLoading: false,

  loadData: async () => {
    set({ isLoading: true });
    const [expenses, exchangeRates] = await Promise.all([loadExpenses(), loadExchangeRates()]);
    set({ expenses, exchangeRates, isLoading: false });
  },

  addExpense: (data) => {
    const expense: Expense = {
      ...data,
      id: uid(),
      createdAt: new Date().toISOString(),
    };
    const expenses = [...get().expenses, expense];
    set({ expenses });
    saveExpenses(expenses);
  },

  updateExpense: (id, patch) => {
    const expenses = get().expenses.map((e) => (e.id === id ? { ...e, ...patch } : e));
    set({ expenses });
    saveExpenses(expenses);
  },

  deleteExpense: (id) => {
    const expenses = get().expenses.filter((e) => e.id !== id);
    set({ expenses });
    saveExpenses(expenses);
  },

  deleteExpensesByGroupId: (groupId) => {
    const expenses = get().expenses.filter((e) => e.groupId !== groupId);
    const exchangeRates = get().exchangeRates.filter((r) => r.groupId !== groupId);
    set({ expenses, exchangeRates });
    saveExpenses(expenses);
    saveExchangeRates(exchangeRates);
  },

  setExchangeRate: (groupId, from, to, rate) => {
    const existing = get().exchangeRates.filter(
      (r) => !(r.groupId === groupId && r.from === from && r.to === to)
    );
    const exchangeRates = [...existing, { groupId, from, to, rate }];
    set({ exchangeRates });
    saveExchangeRates(exchangeRates);
  },
}));
