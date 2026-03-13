import { useMemo } from 'react';
import { useGroupStore } from '../store/groupStore';
import { useExpenseStore } from '../store/expenseStore';
import { calculateBalances, minimizeTransfers } from '../utils/settlement';
import { Transfer } from '../types';

export function useSettlement(groupId: string): Transfer[] {
  const group = useGroupStore((s) => s.groups.find((g) => g.id === groupId));
  const expenses = useExpenseStore((s) => s.expenses.filter((e) => e.groupId === groupId));
  const rates = useExpenseStore((s) => s.exchangeRates.filter((r) => r.groupId === groupId));

  return useMemo(() => {
    if (!group) return [];
    const balances = calculateBalances(
      expenses,
      group.members,
      rates,
      group.baseCurrency,
      groupId
    );
    return minimizeTransfers(balances, group.baseCurrency);
  }, [group, expenses, rates, groupId]);
}
