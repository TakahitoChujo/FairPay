import { SplitEntry, SplitType } from '../types';

export function buildEqualSplits(memberIds: string[]): SplitEntry[] {
  if (memberIds.length === 0) return [];
  const value = Math.round((100 / memberIds.length) * 100) / 100;
  return memberIds.map((memberId) => ({ memberId, type: 'percent' as SplitType, value }));
}

export function computeSplitAmounts(
  totalAmount: number,
  splits: SplitEntry[]
): Map<string, number> {
  const result = new Map<string, number>();

  if (splits.length === 0) return result;

  const type = splits[0].type;

  if (type === 'equal') {
    const share = totalAmount / splits.length;
    splits.forEach((s) => result.set(s.memberId, share));
  } else if (type === 'percent') {
    splits.forEach((s) => result.set(s.memberId, (totalAmount * s.value) / 100));
  } else {
    // amount
    splits.forEach((s) => result.set(s.memberId, s.value));
  }

  // 端数を最初のメンバーに加算
  const total = Array.from(result.values()).reduce((a, b) => a + b, 0);
  const diff = Math.round((totalAmount - total) * 100) / 100;
  if (Math.abs(diff) > 0 && splits.length > 0) {
    const firstId = splits[0].memberId;
    result.set(firstId, Math.round(((result.get(firstId) ?? 0) + diff) * 100) / 100);
  }

  return result;
}

export function validateSplits(
  splits: SplitEntry[],
  totalAmount: number
): { valid: boolean; message?: string } {
  if (splits.length === 0) return { valid: false, message: 'メンバーを選択してください' };

  const type = splits[0].type;

  if (type === 'percent') {
    const sum = splits.reduce((a, s) => a + s.value, 0);
    if (Math.abs(sum - 100) > 0.1) {
      return { valid: false, message: `合計が ${sum.toFixed(1)}% です（100%にしてください）` };
    }
  } else if (type === 'amount') {
    const sum = splits.reduce((a, s) => a + s.value, 0);
    if (Math.abs(sum - totalAmount) > 0.01) {
      return { valid: false, message: `合計金額が一致しません（差額: ${(totalAmount - sum).toFixed(2)}）` };
    }
  }

  return { valid: true };
}

export function convertSplitsToAmounts(splits: SplitEntry[], totalAmount: number): SplitEntry[] {
  const amounts = computeSplitAmounts(totalAmount, splits);
  return splits.map((s) => ({
    memberId: s.memberId,
    type: 'amount',
    value: amounts.get(s.memberId) ?? 0,
  }));
}
