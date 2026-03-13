import { Balance, Expense, ExchangeRate, Member, Transfer } from '../types';
import { convertAmount } from './currency';

export function calculateBalances(
  expenses: Expense[],
  members: Member[],
  rates: ExchangeRate[],
  baseCurrency: string,
  groupId: string
): Balance[] {
  const balanceMap = new Map<string, number>();
  members.forEach((m) => balanceMap.set(m.id, 0));

  for (const expense of expenses) {
    const totalInBase = convertAmount(expense.amount, expense.currency, baseCurrency, rates, groupId);

    // 支払者が立替えた分を加算
    balanceMap.set(expense.paidBy, (balanceMap.get(expense.paidBy) ?? 0) + totalInBase);

    // 各メンバーの負担分を減算
    for (const split of expense.splits) {
      const shareInBase = convertAmount(split.value, expense.currency, baseCurrency, rates, groupId);
      balanceMap.set(split.memberId, (balanceMap.get(split.memberId) ?? 0) - shareInBase);
    }
  }

  return Array.from(balanceMap.entries()).map(([memberId, amount]) => ({ memberId, amount }));
}

export function minimizeTransfers(balances: Balance[], currency: string): Transfer[] {
  const transfers: Transfer[] = [];
  // 小数誤差を丸める
  const rounded = balances
    .map((b) => ({ ...b, amount: Math.round(b.amount * 100) / 100 }))
    .filter((b) => Math.abs(b.amount) > 0.005);

  const creditors = rounded.filter((b) => b.amount > 0).sort((a, b) => b.amount - a.amount);
  const debtors = rounded.filter((b) => b.amount < 0).sort((a, b) => a.amount - b.amount);

  let ci = 0;
  let di = 0;
  let iterations = 0;
  const MAX_ITERATIONS = 1000;

  while (ci < creditors.length && di < debtors.length && iterations++ < MAX_ITERATIONS) {
    const credit = creditors[ci];
    const debt = debtors[di];
    const amount = Math.min(credit.amount, -debt.amount);
    const rounded_amount = Math.round(amount * 100) / 100;

    if (rounded_amount > 0.005) {
      transfers.push({
        from: debt.memberId,
        to: credit.memberId,
        amount: rounded_amount,
        currency,
      });
    }

    credit.amount -= amount;
    debt.amount += amount;

    if (Math.abs(credit.amount) < 0.005) ci++;
    if (Math.abs(debt.amount) < 0.005) di++;
  }

  return transfers;
}
