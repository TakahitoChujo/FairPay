import { useCallback } from 'react';
import { Member, Transfer } from '../types';
import {
  buildPayPayUrl,
  buildMerpayUrl,
  buildLinePayUrl,
  buildLineShareText,
  openUrl,
  shareText,
} from '../utils/deeplink';

export function usePaymentDeepLink(members: Member[], currency: string) {
  const openPayPay = useCallback(
    (amount: number, note?: string) => openUrl(buildPayPayUrl(amount, note)),
    []
  );

  const openMerpay = useCallback(
    (amount: number) => openUrl(buildMerpayUrl(amount)),
    []
  );

  const openLinePay = useCallback(
    (amount: number) => openUrl(buildLinePayUrl(amount)),
    []
  );

  const shareViaLine = useCallback(
    (transfers: Transfer[]) => shareText(buildLineShareText(transfers, members, currency)),
    [members, currency]
  );

  return { openPayPay, openMerpay, openLinePay, shareViaLine };
}
