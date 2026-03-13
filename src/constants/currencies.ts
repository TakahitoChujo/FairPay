export interface CurrencyInfo {
  code: string;
  symbol: string;
  name: string;
  decimals: number;
}

export const CURRENCIES: CurrencyInfo[] = [
  { code: 'JPY', symbol: '¥', name: '日本円', decimals: 0 },
  { code: 'USD', symbol: '$', name: '米ドル', decimals: 2 },
  { code: 'EUR', symbol: '€', name: 'ユーロ', decimals: 2 },
  { code: 'GBP', symbol: '£', name: '英ポンド', decimals: 2 },
  { code: 'KRW', symbol: '₩', name: '韓国ウォン', decimals: 0 },
  { code: 'CNY', symbol: '¥', name: '中国元', decimals: 2 },
  { code: 'THB', symbol: '฿', name: 'タイバーツ', decimals: 2 },
  { code: 'HKD', symbol: 'HK$', name: '香港ドル', decimals: 2 },
  { code: 'TWD', symbol: 'NT$', name: '台湾ドル', decimals: 0 },
  { code: 'SGD', symbol: 'S$', name: 'シンガポールドル', decimals: 2 },
  { code: 'AUD', symbol: 'A$', name: 'オーストラリアドル', decimals: 2 },
  { code: 'CAD', symbol: 'C$', name: 'カナダドル', decimals: 2 },
];

export const getCurrencyInfo = (code: string): CurrencyInfo =>
  CURRENCIES.find((c) => c.code === code) ?? { code, symbol: code, name: code, decimals: 2 };
