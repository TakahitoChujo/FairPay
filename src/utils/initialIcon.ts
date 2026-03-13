import { MemberColors } from '../constants/colors';

export function extractInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '?';

  // 日本語名（スペース区切り）
  const parts = trimmed.split(/[\s　]+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  // 英語名
  if (/^[A-Za-z]/.test(trimmed)) {
    return trimmed.substring(0, 2).toUpperCase();
  }

  // 日本語（1文字または2文字）
  return trimmed.substring(0, 2);
}

export function generateMemberColor(index: number): string {
  return MemberColors[index % MemberColors.length];
}

export function getContrastTextColor(bgColor: string): '#000000' | '#FFFFFF' {
  const hex = bgColor.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  // 相対輝度
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? '#000000' : '#FFFFFF';
}
