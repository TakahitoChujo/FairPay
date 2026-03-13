// react-native と expo-sharing をモック（Node環境では動かないため）
jest.mock('react-native', () => ({ Linking: { canOpenURL: jest.fn(), openURL: jest.fn() } }));
jest.mock('expo-sharing', () => ({ isAvailableAsync: jest.fn(), shareAsync: jest.fn() }));

import { buildPayPayUrl, buildMerpayUrl, buildLinePayUrl, buildLineShareText } from '../src/utils/deeplink';
import { Member, Transfer } from '../src/types';

describe('buildPayPayUrl', () => {
  it('金額が含まれる', () => {
    const url = buildPayPayUrl(1500);
    expect(url).toContain('paypay://');
    expect(url).toContain('1500');
  });

  it('小数は切り捨て', () => {
    const url = buildPayPayUrl(999.9);
    expect(url).toContain('1000');
  });

  it('noteが含まれる', () => {
    const url = buildPayPayUrl(500, 'テスト');
    expect(url).toContain('note');
  });
});

describe('buildMerpayUrl', () => {
  it('merpay://スキーム', () => {
    expect(buildMerpayUrl(2000)).toContain('merpay://');
    expect(buildMerpayUrl(2000)).toContain('2000');
  });
});

describe('buildLinePayUrl', () => {
  it('linepay://スキーム', () => {
    expect(buildLinePayUrl(3000)).toContain('linepay://');
    expect(buildLinePayUrl(3000)).toContain('3000');
  });
});

describe('buildLineShareText', () => {
  const members: Member[] = [
    { id: 'A', name: '田中', color: '#FF0000' },
    { id: 'B', name: '山田', color: '#00FF00' },
  ];
  const transfers: Transfer[] = [
    { from: 'A', to: 'B', amount: 1000, currency: 'JPY' },
  ];

  it('精算テキストに名前と金額が含まれる', () => {
    const text = buildLineShareText(transfers, members, 'JPY');
    expect(text).toContain('田中');
    expect(text).toContain('山田');
    expect(text).toContain('¥1,000');
  });

  it('見出しが含まれる', () => {
    const text = buildLineShareText(transfers, members, 'JPY');
    expect(text).toContain('精算');
  });
});
