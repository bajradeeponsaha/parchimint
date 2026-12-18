import { CURRENCIES } from './constants';
import type { CurrencyCode, DateFormat } from './types';

export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  options?: { pdfSafe?: boolean }
): string {
  const meta = CURRENCIES[currency];
  const safe = Number.isFinite(amount) ? amount : 0;
  const formattedNumber = new Intl.NumberFormat(meta.locale, {
    minimumFractionDigits: meta.decimals,
    maximumFractionDigits: meta.decimals,
  }).format(safe);

  const symbol = options?.pdfSafe ? meta.pdfSymbol : meta.symbol;
  return `${symbol}${formattedNumber}`;
}

export function formatDateDisplay(isoDate: string, format: DateFormat): string {
  if (!isoDate) return '—';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const [, yyyy, mm, dd] = match;
  if (format === 'DD/MM/YYYY') return `${dd}/${mm}/${yyyy}`;
  if (format === 'MM/DD/YYYY') return `${mm}/${dd}/${yyyy}`;
  return `${yyyy}-${mm}-${dd}`;
}

export function incrementInvoiceNumber(current: string): string {
  const trimmed = current.trim();
  const match = /^(.*?)(\d+)$/.exec(trimmed);
  if (!match) {
    return `${trimmed || 'INV'}-001`;
  }
  const [, prefix, numStr] = match;
  const nextNum = String(Number(numStr) + 1).padStart(numStr.length, '0');
  return `${prefix}${nextNum}`;
}
