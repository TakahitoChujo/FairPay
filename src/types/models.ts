export type ExpenseCategory =
  | 'food'
  | 'transport'
  | 'accommodation'
  | 'entertainment'
  | 'shopping'
  | 'other';

export type SplitType = 'equal' | 'percent' | 'amount';

export interface SplitEntry {
  memberId: string;
  type: SplitType;
  value: number;
}

export interface Member {
  id: string;
  name: string;
  color: string;
}

export interface Group {
  id: string;
  name: string;
  baseCurrency: string;
  members: Member[];
  createdAt: string;
}

export interface Expense {
  id: string;
  groupId: string;
  title: string;
  amount: number;
  currency: string;
  paidBy: string; // memberId
  splits: SplitEntry[];
  category: ExpenseCategory;
  createdAt: string;
}

export interface ExchangeRate {
  groupId: string;
  from: string;
  to: string;
  rate: number;
}

export interface Balance {
  memberId: string;
  amount: number; // 正 = 受取, 負 = 支払い
}

export interface Transfer {
  from: string; // memberId
  to: string;   // memberId
  amount: number;
  currency: string;
}
