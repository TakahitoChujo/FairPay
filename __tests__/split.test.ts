import { buildEqualSplits, computeSplitAmounts, validateSplits, convertSplitsToAmounts } from '../src/utils/split';

describe('buildEqualSplits', () => {
  it('3人: 各33.3%', () => {
    const splits = buildEqualSplits(['A', 'B', 'C']);
    expect(splits).toHaveLength(3);
    splits.forEach((s) => expect(s.type).toBe('percent'));
    const total = splits.reduce((s, e) => s + e.value, 0);
    // 33.33 × 3 = 99.99: 丸め誤差は許容（精算時に端数調整される）
    expect(total).toBeGreaterThan(99);
  });

  it('空配列 → 空を返す', () => {
    expect(buildEqualSplits([])).toHaveLength(0);
  });
});

describe('computeSplitAmounts', () => {
  it('equal: 3000円を3人で均等', () => {
    const splits = [
      { memberId: 'A', type: 'equal' as const, value: 0 },
      { memberId: 'B', type: 'equal' as const, value: 0 },
      { memberId: 'C', type: 'equal' as const, value: 0 },
    ];
    const result = computeSplitAmounts(3000, splits);
    expect(result.get('A')).toBeCloseTo(1000);
    expect(result.get('B')).toBeCloseTo(1000);
    expect(result.get('C')).toBeCloseTo(1000);
  });

  it('percent: 50%, 30%, 20%', () => {
    const splits = [
      { memberId: 'A', type: 'percent' as const, value: 50 },
      { memberId: 'B', type: 'percent' as const, value: 30 },
      { memberId: 'C', type: 'percent' as const, value: 20 },
    ];
    const result = computeSplitAmounts(1000, splits);
    expect(result.get('A')).toBeCloseTo(500);
    expect(result.get('B')).toBeCloseTo(300);
    expect(result.get('C')).toBeCloseTo(200);
  });

  it('amount: 端数を先頭メンバーに加算', () => {
    const splits = [
      { memberId: 'A', type: 'amount' as const, value: 333 },
      { memberId: 'B', type: 'amount' as const, value: 333 },
      { memberId: 'C', type: 'amount' as const, value: 333 },
    ];
    const result = computeSplitAmounts(1000, splits);
    const total = (result.get('A') ?? 0) + (result.get('B') ?? 0) + (result.get('C') ?? 0);
    expect(total).toBeCloseTo(1000);
  });
});

describe('validateSplits', () => {
  it('percent合計100% → valid', () => {
    const splits = [
      { memberId: 'A', type: 'percent' as const, value: 60 },
      { memberId: 'B', type: 'percent' as const, value: 40 },
    ];
    expect(validateSplits(splits, 1000).valid).toBe(true);
  });

  it('percent合計が100%でない → invalid', () => {
    const splits = [
      { memberId: 'A', type: 'percent' as const, value: 60 },
      { memberId: 'B', type: 'percent' as const, value: 30 },
    ];
    expect(validateSplits(splits, 1000).valid).toBe(false);
  });

  it('amount合計が一致 → valid', () => {
    const splits = [
      { memberId: 'A', type: 'amount' as const, value: 600 },
      { memberId: 'B', type: 'amount' as const, value: 400 },
    ];
    expect(validateSplits(splits, 1000).valid).toBe(true);
  });

  it('空配列 → invalid', () => {
    expect(validateSplits([], 1000).valid).toBe(false);
  });
});

describe('convertSplitsToAmounts', () => {
  it('percent → amount変換で合計が元の金額と一致', () => {
    const splits = [
      { memberId: 'A', type: 'percent' as const, value: 50 },
      { memberId: 'B', type: 'percent' as const, value: 50 },
    ];
    const result = convertSplitsToAmounts(splits, 3000);
    const total = result.reduce((s, e) => s + e.value, 0);
    expect(total).toBeCloseTo(3000);
    result.forEach((s) => expect(s.type).toBe('amount'));
  });
});
