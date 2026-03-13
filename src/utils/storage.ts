import AsyncStorage from '@react-native-async-storage/async-storage';
import { Group, Expense, ExchangeRate } from '../types';

const KEYS = {
  GROUPS: '@warikan/groups',
  EXPENSES: '@warikan/expenses',
  EXCHANGE_RATES: '@warikan/exchange_rates',
  SETTINGS: '@warikan/settings',
} as const;

async function save<T>(key: string, data: T): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(data));
}

async function load<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const saveGroups = (groups: Group[]) => save(KEYS.GROUPS, groups);
export const loadGroups = () => load<Group[]>(KEYS.GROUPS, []);

export const saveExpenses = (expenses: Expense[]) => save(KEYS.EXPENSES, expenses);
export const loadExpenses = () => load<Expense[]>(KEYS.EXPENSES, []);

export const saveExchangeRates = (rates: ExchangeRate[]) => save(KEYS.EXCHANGE_RATES, rates);
export const loadExchangeRates = () => load<ExchangeRate[]>(KEYS.EXCHANGE_RATES, []);

export interface AppSettings {
  hapticEnabled: boolean;
}
export const DEFAULT_SETTINGS: AppSettings = { hapticEnabled: true };
export const saveSettings = (settings: AppSettings) => save(KEYS.SETTINGS, settings);
export const loadSettings = () => load<AppSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS);
