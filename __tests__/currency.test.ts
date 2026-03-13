import { convertAmount, formatCurrency, getCurrencySymbol, getCurrencyDecimals } from '../src/utils/currency';
import { ExchangeRate } from '../src/types';

const rates: ExchangeRate[] = [
  { groupId: 'g1', from: 'USD', to: 'JPY', rate: 150 },
  { groupId: 'g1', from: 'EUR', to: 'JPY', rate: 160 },
];

describe('convertAmount', () => {
  it('同一通貨: 変換なし', () => {
    expect(convertAmount(1000, 'JPY', 'JPY', rates, 'g1')).toBe(1000);
  });

  it('USD→JPY: rate=150', () => {
    expect(convertAmount(10, 'USD', 'JPY', rates, 'g1')).toBeCloseTo(1500);
  });

  it('逆レート: JPY→USD (rate=1/150)', () => {
    expect(convertAmount(1500, 'JPY', 'USD', rates, 'g1')).toBeCloseTo(10);
  });

  it('レートが見つからない場合は1:1', () => {
    expect(convertAmount(100, 'AUD', 'JPY', rates, 'g1')).toBe(100);
  });
});

describe('formatCurrency', () => {
  it('JPY: 小数なし', () => {
    expect(formatCurrency(1234, 'JPY')).toBe('¥1,234');
  });

  it('USD: 小数2桁', () => {
    expect(formatCurrency(12.5, 'USD')).toBe('$12.50');
  });

  it('KRW: 小数なし', () => {
    expect(formatCurrency(10000, 'KRW')).toBe('₩10,000');
  });
});

describe('getCurrencySymbol', () => {
  it('JPY → ¥', () => expect(getCurrencySymbol('JPY')).toBe('¥'));
  it('USD → $', () => expect(getCurrencySymbol('USD')).toBe('$'));
  it('EUR → €', () => expect(getCurrencySymbol('EUR')).toBe('€'));
});

describe('getCurrencyDecimals', () => {
  it('JPY → 0', () => expect(getCurrencyDecimals('JPY')).toBe(0));
  it('USD → 2', () => expect(getCurrencyDecimals('USD')).toBe(2));
  it('KRW → 0', () => expect(getCurrencyDecimals('KRW')).toBe(0));
});
