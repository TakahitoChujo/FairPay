// react-native の Dimensions をモック（モジュールロード前に設定必須）
jest.mock('react-native', () => ({
  Dimensions: {
    get: jest.fn().mockReturnValue({ width: 390, height: 844 }),
  },
}));

import { rs, rp, scale, SCREEN_WIDTH } from '../src/utils/responsive';

describe('responsive utility — base width 390pt', () => {
  it('SCREEN_WIDTH が 390 である', () => {
    expect(SCREEN_WIDTH).toBe(390);
  });

  it('scale が 1.0 である', () => {
    expect(scale).toBeCloseTo(1.0);
  });

  describe('rs (フォントサイズスケール)', () => {
    it('16 → 16 (等倍)', () => {
      expect(rs(16)).toBe(16);
    });

    it('13 → 13 (等倍)', () => {
      expect(rs(13)).toBe(13);
    });

    it('11 → 11 (等倍)', () => {
      expect(rs(11)).toBe(11);
    });

    it('数値を返す (NaNでない)', () => {
      expect(typeof rs(16)).toBe('number');
      expect(isNaN(rs(16))).toBe(false);
    });

    it('0.5刻みの値を返す', () => {
      const result = rs(15);
      expect(result * 2).toBe(Math.round(result * 2));
    });
  });

  describe('rp (スペーシング・寸法スケール)', () => {
    it('16 → 16 (等倍)', () => {
      expect(rp(16)).toBe(16);
    });

    it('整数を返す', () => {
      expect(Number.isInteger(rp(16))).toBe(true);
      expect(Number.isInteger(rp(14))).toBe(true);
      expect(Number.isInteger(rp(28))).toBe(true);
      expect(Number.isInteger(rp(56))).toBe(true);
    });
  });
});

// iPhone SE (375pt) — モジュール再ロードで確認
describe('small screen — iPhone SE 375pt', () => {
  let rs375: (n: number) => number;
  let rp375: (n: number) => number;
  let scale375: number;

  beforeAll(() => {
    jest.resetModules();
    jest.mock('react-native', () => ({
      Dimensions: {
        get: jest.fn().mockReturnValue({ width: 375, height: 667 }),
      },
    }));
    const m = require('../src/utils/responsive');
    rs375 = m.rs;
    rp375 = m.rp;
    scale375 = m.scale;
  });

  it('scale が 1.0 未満である', () => {
    expect(scale375).toBeLessThan(1.0);
  });

  it('scale が 0.85 以上である（クランプ下限）', () => {
    expect(scale375).toBeGreaterThanOrEqual(0.85);
  });

  it('rs(16) がベース幅より小さい', () => {
    expect(rs375(16)).toBeLessThan(16);
  });

  it('rp(16) がベース幅より小さい', () => {
    expect(rp375(16)).toBeLessThan(16);
  });

  it('rs(16) が 85% 以上の値を返す', () => {
    expect(rs375(16)).toBeGreaterThanOrEqual(16 * 0.85);
  });
});

// iPhone 14 Plus (430pt)
describe('large screen — iPhone 14 Plus 430pt', () => {
  let rs430: (n: number) => number;
  let rp430: (n: number) => number;
  let scale430: number;

  beforeAll(() => {
    jest.resetModules();
    jest.mock('react-native', () => ({
      Dimensions: {
        get: jest.fn().mockReturnValue({ width: 430, height: 932 }),
      },
    }));
    const m = require('../src/utils/responsive');
    rs430 = m.rs;
    rp430 = m.rp;
    scale430 = m.scale;
  });

  it('scale が 1.0 超である', () => {
    expect(scale430).toBeGreaterThan(1.0);
  });

  it('scale が 1.10 以下である（クランプ上限）', () => {
    expect(scale430).toBeLessThanOrEqual(1.10);
  });

  it('rs(16) がベース幅より大きい', () => {
    expect(rs430(16)).toBeGreaterThan(16);
  });

  it('rp(16) がベース幅より大きい', () => {
    expect(rp430(16)).toBeGreaterThan(16);
  });

  it('rs(16) が 110% + 0.5 以内に収まる', () => {
    expect(rs430(16)).toBeLessThanOrEqual(16 * 1.1 + 0.5);
  });

  it('rp(16) が 110% + 1 以内に収まる', () => {
    expect(rp430(16)).toBeLessThanOrEqual(Math.ceil(16 * 1.1) + 1);
  });
});

// 極小スクリーン (300pt) — クランプ下限確認
describe('clamp floor — 極小スクリーン 300pt', () => {
  let rsSmall: (n: number) => number;
  let rpSmall: (n: number) => number;
  let scaleSmall: number;

  beforeAll(() => {
    jest.resetModules();
    jest.mock('react-native', () => ({
      Dimensions: {
        get: jest.fn().mockReturnValue({ width: 300, height: 600 }),
      },
    }));
    const m = require('../src/utils/responsive');
    rsSmall = m.rs;
    rpSmall = m.rp;
    scaleSmall = m.scale;
  });

  it('scale が 0.85 にクランプされる (300/390=0.769 < 0.85)', () => {
    expect(scaleSmall).toBe(0.85);
  });

  it('rs(100) が 85 になる', () => {
    expect(rsSmall(100)).toBeCloseTo(85, 0);
  });

  it('rp(100) が 85 になる', () => {
    expect(rpSmall(100)).toBe(85);
  });
});

// 極大スクリーン (500pt) — クランプ上限確認
describe('clamp ceiling — 極大スクリーン 500pt', () => {
  let scaleHuge: number;

  beforeAll(() => {
    jest.resetModules();
    jest.mock('react-native', () => ({
      Dimensions: {
        get: jest.fn().mockReturnValue({ width: 500, height: 1000 }),
      },
    }));
    const m = require('../src/utils/responsive');
    scaleHuge = m.scale;
  });

  it('scale が 1.10 にクランプされる (500/390=1.282 > 1.10)', () => {
    expect(scaleHuge).toBe(1.10);
  });
});
