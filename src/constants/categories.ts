import { ExpenseCategory } from '../types';

export interface CategoryInfo {
  id: ExpenseCategory;
  label: string;
  emoji: string;
}

export const CATEGORIES: CategoryInfo[] = [
  { id: 'food', label: '食事', emoji: '🍽️' },
  { id: 'transport', label: '交通', emoji: '🚃' },
  { id: 'accommodation', label: '宿泊', emoji: '🏨' },
  { id: 'entertainment', label: '観光・娯楽', emoji: '🎡' },
  { id: 'shopping', label: '買い物', emoji: '🛍️' },
  { id: 'other', label: 'その他', emoji: '📦' },
];

export const getCategoryInfo = (id: ExpenseCategory): CategoryInfo =>
  CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
