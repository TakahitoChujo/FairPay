import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Group, Expense, ExchangeRate } from '../types';

// SecureStore キー (使用可能文字: 英数字・.・-・_)
const K = {
  MIGRATED: 'wrkn.migrated',
  GROUP_IDS: 'wrkn.group.ids',
  group: (id: string) => `wrkn.g.${id}`,
  EXPENSE_IDS: 'wrkn.expense.ids',
  expense: (id: string) => `wrkn.e.${id}`,
  RATE_KEYS: 'wrkn.rate.keys',
  rate: (groupId: string, from: string, to: string) => `wrkn.r.${groupId}.${from}.${to}`,
  SETTINGS: 'wrkn.settings',
};

async function secureGet<T>(key: string): Promise<T | null> {
  try {
    const value = await SecureStore.getItemAsync(key);
    if (!value) return null;
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

async function secureSet(key: string, value: unknown): Promise<void> {
  await SecureStore.setItemAsync(key, JSON.stringify(value));
}

// AsyncStorage → SecureStore への移行（初回起動時のみ実行）
let migrationPromise: Promise<void> | null = null;

function getMigration(): Promise<void> {
  if (!migrationPromise) migrationPromise = runMigration();
  return migrationPromise;
}

async function runMigration(): Promise<void> {
  const done = await SecureStore.getItemAsync(K.MIGRATED);
  if (done === '1') return;

  try {
    const raw = await AsyncStorage.getItem('@warikan/groups');
    if (raw) {
      await saveGroups(JSON.parse(raw));
      await AsyncStorage.removeItem('@warikan/groups');
    }
  } catch { /* 移行失敗は非致命的 */ }

  try {
    const raw = await AsyncStorage.getItem('@warikan/expenses');
    if (raw) {
      await saveExpenses(JSON.parse(raw));
      await AsyncStorage.removeItem('@warikan/expenses');
    }
  } catch { /* 移行失敗は非致命的 */ }

  try {
    const raw = await AsyncStorage.getItem('@warikan/exchange_rates');
    if (raw) {
      await saveExchangeRates(JSON.parse(raw));
      await AsyncStorage.removeItem('@warikan/exchange_rates');
    }
  } catch { /* 移行失敗は非致命的 */ }

  try {
    const raw = await AsyncStorage.getItem('@warikan/settings');
    if (raw) {
      await SecureStore.setItemAsync(K.SETTINGS, raw);
      await AsyncStorage.removeItem('@warikan/settings');
    }
  } catch { /* 移行失敗は非致命的 */ }

  await SecureStore.setItemAsync(K.MIGRATED, '1');
}

// グループをエンティティごとに暗号化保存
export async function saveGroups(groups: Group[]): Promise<void> {
  await secureSet(K.GROUP_IDS, groups.map((g) => g.id));
  await Promise.all(groups.map((g) => secureSet(K.group(g.id), g)));
}

export async function loadGroups(): Promise<Group[]> {
  await getMigration();
  const ids = await secureGet<string[]>(K.GROUP_IDS);
  if (!ids || ids.length === 0) return [];
  const results = await Promise.all(ids.map((id) => secureGet<Group>(K.group(id))));
  return results.filter((g): g is Group => g !== null);
}

export async function saveExpenses(expenses: Expense[]): Promise<void> {
  await secureSet(K.EXPENSE_IDS, expenses.map((e) => e.id));
  await Promise.all(expenses.map((e) => secureSet(K.expense(e.id), e)));
}

export async function loadExpenses(): Promise<Expense[]> {
  const ids = await secureGet<string[]>(K.EXPENSE_IDS);
  if (!ids || ids.length === 0) return [];
  const results = await Promise.all(ids.map((id) => secureGet<Expense>(K.expense(id))));
  return results.filter((e): e is Expense => e !== null);
}

export async function saveExchangeRates(rates: ExchangeRate[]): Promise<void> {
  const keys = rates.map((r) => K.rate(r.groupId, r.from, r.to));
  await secureSet(K.RATE_KEYS, keys);
  await Promise.all(rates.map((r) => secureSet(K.rate(r.groupId, r.from, r.to), r)));
}

export async function loadExchangeRates(): Promise<ExchangeRate[]> {
  const keys = await secureGet<string[]>(K.RATE_KEYS);
  if (!keys || keys.length === 0) return [];
  const results = await Promise.all(keys.map((key) => secureGet<ExchangeRate>(key)));
  return results.filter((r): r is ExchangeRate => r !== null);
}

export interface AppSettings {
  hapticEnabled: boolean;
}
export const DEFAULT_SETTINGS: AppSettings = { hapticEnabled: true };

export async function saveSettings(settings: AppSettings): Promise<void> {
  await secureSet(K.SETTINGS, settings);
}

export async function loadSettings(): Promise<AppSettings> {
  await getMigration();
  const settings = await secureGet<AppSettings>(K.SETTINGS);
  return settings ?? DEFAULT_SETTINGS;
}
