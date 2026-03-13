import { ExchangeRate } from '../types';
import { getCurrencyInfo } from '../constants/currencies';

export function convertAmount(
  amount: number,
  from: string,
  to: string,
  rates: ExchangeRate[],
  groupId: string
): number {
  if (from === to) return amount;

  const rate = rates.find(
    (r) => r.groupId === groupId && r.from === from && r.to === to
  )?.rate;

  if (rate !== undefined) return amount * rate;

  // 逆レートを試みる
  const inverseRate = rates.find(
    (r) => r.groupId === groupId && r.from === to && r.to === from
  )?.rate;

  if (inverseRate !== undefined && inverseRate !== 0) return amount / inverseRate;

  // レートが見つからない場合は1:1として扱う
  return amount;
}

export function formatCurrency(amount: number, currency: string): string {
  const info = getCurrencyInfo(currency);
  const symbol = info.symbol;
  const decimals = info.decimals;
  const formatted = amount.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${symbol}${formatted}`;
}

export function getCurrencySymbol(currency: string): string {
  return getCurrencyInfo(currency).symbol;
}

export function getCurrencyDecimals(currency: string): number {
  return getCurrencyInfo(currency).decimals;
}
