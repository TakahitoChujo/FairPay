import { calculateBalances, minimizeTransfers } from '../src/utils/settlement';
import { Expense, Member, ExchangeRate } from '../src/types';

const members: Member[] = [
  { id: 'A', name: '田中', color: '#FF6B6B' },
  { id: 'B', name: '山田', color: '#4ECDC4' },
  { id: 'C', name: '鈴木', color: '#45B7D1' },
];

const makeExpense = (overrides: Partial<Expense>): Expense => ({
  id: 'e1', groupId: 'g1', title: 'test', amount: 3000,
  currency: 'JPY', paidBy: 'A',
  splits: [
    { memberId: 'A', type: 'amount', value: 1000 },
    { memberId: 'B', type: 'amount', value: 1000 },
    { memberId: 'C', type: 'amount', value: 1000 },
  ],
  category: 'food', createdAt: '2025-01-01T00:00:00Z',
  ...overrides,
});

describe('calculateBalances', () => {
  it('3人均等割りでAが立替: Aは+2000, B/Cは-1000', () => {
    const expenses = [makeExpense({})];
    const balances = calculateBalances(expenses, members, [], 'JPY', 'g1');
    const get = (id: string) => balances.find((b) => b.memberId === id)!.amount;
    expect(get('A')).toBeCloseTo(2000);
    expect(get('B')).toBeCloseTo(-1000);
    expect(get('C')).toBeCloseTo(-1000);
  });

  it('支出がない場合は全員0', () => {
    const balances = calculateBalances([], members, [], 'JPY', 'g1');
    balances.forEach((b) => expect(b.amount).toBe(0));
  });

  it('複数支出の合算', () => {
    const e1 = makeExpense({ id: 'e1', amount: 3000, paidBy: 'A' });
    const e2 = makeExpense({
      id: 'e2', amount: 3000, paidBy: 'B',
      splits: [
        { memberId: 'A', type: 'amount', value: 1000 },
        { memberId: 'B', type: 'amount', value: 1000 },
        { memberId: 'C', type: 'amount', value: 1000 },
      ],
    });
    const balances = calculateBalances([e1, e2], members, [], 'JPY', 'g1');
    const get = (id: string) => balances.find((b) => b.memberId === id)!.amount;
    expect(get('A')).toBeCloseTo(1000);  // 3000支払 - 2000負担
    expect(get('B')).toBeCloseTo(1000);  // 3000支払 - 2000負担
    expect(get('C')).toBeCloseTo(-2000); // 0支払 - 2000負担
  });

  it('為替レートを使って変換', () => {
    const rates: ExchangeRate[] = [{ groupId: 'g1', from: 'USD', to: 'JPY', rate: 150 }];
    // splits も USD 単位 (合計10USD)
    const expense = makeExpense({
      amount: 10, currency: 'USD',
      splits: [
        { memberId: 'A', type: 'amount', value: 10 / 3 },
        { memberId: 'B', type: 'amount', value: 10 / 3 },
        { memberId: 'C', type: 'amount', value: 10 / 3 },
      ],
    });
    const balances = calculateBalances([expense], members, rates, 'JPY', 'g1');
    // A: 10USD(=1500JPY)支払 - (10/3)USD(=500JPY)負担 = +1000JPY
    const get = (id: string) => balances.find((b) => b.memberId === id)!.amount;
    expect(get('A')).toBeCloseTo(1000);
    expect(get('B')).toBeCloseTo(-500);
    expect(get('C')).toBeCloseTo(-500);
  });
});

describe('minimizeTransfers', () => {
  it('A+2000, B-1000, C-1000 → 2回の送金', () => {
    const balances = [
      { memberId: 'A', amount: 2000 },
      { memberId: 'B', amount: -1000 },
      { memberId: 'C', amount: -1000 },
    ];
    const transfers = minimizeTransfers(balances, 'JPY');
    expect(transfers).toHaveLength(2);
    expect(transfers.every((t) => t.to === 'A')).toBe(true);
    expect(transfers.reduce((s, t) => s + t.amount, 0)).toBeCloseTo(2000);
  });

  it('全員0の場合は精算なし', () => {
    const balances = members.map((m) => ({ memberId: m.id, amount: 0 }));
    expect(minimizeTransfers(balances, 'JPY')).toHaveLength(0);
  });

  it('4人: A+3000, B-1000, C-1000, D-1000 → 3回', () => {
    const balances = [
      { memberId: 'A', amount: 3000 },
      { memberId: 'B', amount: -1000 },
      { memberId: 'C', amount: -1000 },
      { memberId: 'D', amount: -1000 },
    ];
    const transfers = minimizeTransfers(balances, 'JPY');
    expect(transfers).toHaveLength(3);
  });

  it('最小化: 相互立替があっても最小回数で精算', () => {
    // A→B: 500, B→A: 300 → A→B 200 の1回になる
    const balances = [
      { memberId: 'A', amount: -200 },
      { memberId: 'B', amount: 200 },
    ];
    const transfers = minimizeTransfers(balances, 'JPY');
    expect(transfers).toHaveLength(1);
    expect(transfers[0].from).toBe('A');
    expect(transfers[0].to).toBe('B');
    expect(transfers[0].amount).toBeCloseTo(200);
  });
});
