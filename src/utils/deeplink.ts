import { Linking } from 'react-native';
import * as ExpoSharing from 'expo-sharing';
import { Member, Transfer } from '../types';
import { formatCurrency } from './currency';

const NOTE_MAX_LENGTH = 100;

function sanitizeNote(note: string): string {
  return note.trim().slice(0, NOTE_MAX_LENGTH);
}

export function buildPayPayUrl(amount: number, note?: string): string {
  const params = new URLSearchParams({ amount: String(Math.round(amount)) });
  if (note) params.append('note', sanitizeNote(note));
  return `paypay://pay?${params.toString()}`;
}

export function buildMerpayUrl(amount: number): string {
  return `merpay://payment?amount=${Math.round(amount)}`;
}

export function buildLinePayUrl(amount: number): string {
  return `linepay://payment?amount=${Math.round(amount)}`;
}

export function buildLineShareText(
  transfers: Transfer[],
  members: Member[],
  currency: string
): string {
  const getMemberName = (id: string) => members.find((m) => m.id === id)?.name ?? '不明';
  const lines = transfers.map(
    (t) => `${getMemberName(t.from)} → ${getMemberName(t.to)}: ${formatCurrency(t.amount, currency)}`
  );
  return `【精算のお知らせ】\n${lines.join('\n')}`;
}

export async function canOpenUrl(url: string): Promise<boolean> {
  try {
    return await Linking.canOpenURL(url);
  } catch {
    return false;
  }
}

const ALLOWED_SCHEMES = ['paypay:', 'merpay:', 'linepay:', 'line:'];

export async function openUrl(url: string): Promise<void> {
  const scheme = url.split('://')[0] + ':';
  if (!ALLOWED_SCHEMES.includes(scheme)) return;
  const canOpen = await canOpenUrl(url);
  if (canOpen) {
    await Linking.openURL(url);
  }
}

export async function shareText(text: string): Promise<void> {
  const isAvailable = await ExpoSharing.isAvailableAsync();
  if (isAvailable) {
    // expo-sharing はファイル共有のため、テキストはLINEのURLスキームで共有
    const encoded = encodeURIComponent(text);
    await Linking.openURL(`line://msg/text/?${encoded}`);
  } else {
    await Linking.openURL(`line://msg/text/?${encodeURIComponent(text)}`);
  }
}
