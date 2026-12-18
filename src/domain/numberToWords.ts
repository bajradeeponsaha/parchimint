import { CURRENCIES } from './constants';
import type { ComplianceMode, CurrencyCode } from './types';

const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

function twoDigitsToWords(n: number): string {
  if (n === 0) return '';
  if (n < 20) return ONES[n];
  const ten = Math.floor(n / 10);
  const one = n % 10;
  return one ? `${TENS[ten]} ${ONES[one]}` : TENS[ten];
}

function threeDigitsToWords(n: number): string {
  if (n === 0) return '';
  const hundreds = Math.floor(n / 100);
  const remainder = n % 100;
  const parts: string[] = [];
  if (hundreds > 0) parts.push(`${ONES[hundreds]} Hundred`);
  if (remainder > 0) parts.push(twoDigitsToWords(remainder));
  return parts.join(' ');
}

function integerToIndianWords(num: number): string {
  if (num === 0) return 'Zero';
  const crore = Math.floor(num / 10_000_000);
  const lakh = Math.floor((num % 10_000_000) / 100_000);
  const thousand = Math.floor((num % 100_000) / 1_000);
  const rest = num % 1_000;

  const parts: string[] = [];
  if (crore > 0) parts.push(`${integerToIndianWords(crore)} Crore`);
  if (lakh > 0) parts.push(`${twoDigitsToWords(lakh)} Lakh`);
  if (thousand > 0) parts.push(`${twoDigitsToWords(thousand)} Thousand`);
  if (rest > 0) parts.push(threeDigitsToWords(rest));
  return parts.join(' ').trim();
}

function integerToInternationalWords(num: number): string {
  if (num === 0) return 'Zero';
  const scales = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];
  let n = num;
  let scaleIndex = 0;
  const parts: string[] = [];

  while (n > 0 && scaleIndex < scales.length) {
    const chunk = n % 1000;
    if (chunk > 0) {
      const chunkWords = threeDigitsToWords(chunk);
      const scale = scales[scaleIndex];
      parts.unshift(scale ? `${chunkWords} ${scale}` : chunkWords);
    }
    n = Math.floor(n / 1000);
    scaleIndex += 1;
  }

  return parts.join(' ').trim();
}

export function amountToWords(
  amount: number,
  currency: CurrencyCode,
  mode: ComplianceMode
): string {
  const meta = CURRENCIES[currency];
  const safeAmount = Math.max(0, Number.isFinite(amount) ? amount : 0);
  const factor = meta.decimals === 0 ? 1 : 100;
  const totalMinor = Math.round(safeAmount * factor);
  const major = Math.floor(totalMinor / factor);
  const minor = totalMinor % factor;

  const useIndianScale = currency === 'INR' || mode === 'india_gst';
  const convertInt = useIndianScale ? integerToIndianWords : integerToInternationalWords;

  const majorWords = convertInt(major);
  if (minor > 0 && meta.minorUnit) {
    const minorWords = convertInt(minor);
    return `${meta.majorUnit} ${majorWords} and ${minorWords} ${meta.minorUnit} Only`;
  }

  return `${meta.majorUnit} ${majorWords} Only`;
}
