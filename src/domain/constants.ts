import type { CurrencyCode, InvoiceAccentColor, InvoiceData, LineItem } from './types';

export interface IndianState {
  code: string;
  name: string;
}

export const INDIAN_STATES: IndianState[] = [
  { code: '01', name: 'Jammu & Kashmir' },
  { code: '02', name: 'Himachal Pradesh' },
  { code: '03', name: 'Punjab' },
  { code: '04', name: 'Chandigarh' },
  { code: '05', name: 'Uttarakhand' },
  { code: '06', name: 'Haryana' },
  { code: '07', name: 'Delhi' },
  { code: '08', name: 'Rajasthan' },
  { code: '09', name: 'Uttar Pradesh' },
  { code: '10', name: 'Bihar' },
  { code: '11', name: 'Sikkim' },
  { code: '12', name: 'Arunachal Pradesh' },
  { code: '13', name: 'Nagaland' },
  { code: '14', name: 'Manipur' },
  { code: '15', name: 'Mizoram' },
  { code: '16', name: 'Tripura' },
  { code: '17', name: 'Meghalaya' },
  { code: '18', name: 'Assam' },
  { code: '19', name: 'West Bengal' },
  { code: '20', name: 'Jharkhand' },
  { code: '21', name: 'Odisha' },
  { code: '22', name: 'Chhattisgarh' },
  { code: '23', name: 'Madhya Pradesh' },
  { code: '24', name: 'Gujarat' },
  { code: '26', name: 'Dadra & Nagar Haveli and Daman & Diu' },
  { code: '27', name: 'Maharashtra' },
  { code: '29', name: 'Karnataka' },
  { code: '30', name: 'Goa' },
  { code: '31', name: 'Lakshadweep' },
  { code: '32', name: 'Kerala' },
  { code: '33', name: 'Tamil Nadu' },
  { code: '34', name: 'Puducherry' },
  { code: '35', name: 'Andaman & Nicobar Islands' },
  { code: '36', name: 'Telangana' },
  { code: '37', name: 'Andhra Pradesh' },
  { code: '38', name: 'Ladakh' },
  { code: '97', name: 'Other Territory' },
];

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  pdfSymbol: string; // ASCII-safe fallback for Helvetica standard PDF font
  name: string;
  majorUnit: string;
  minorUnit: string;
  decimals: number;
  locale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  INR: {
    code: 'INR',
    symbol: '₹',
    pdfSymbol: 'Rs.',
    name: 'Indian Rupee',
    majorUnit: 'Rupees',
    minorUnit: 'Paise',
    decimals: 2,
    locale: 'en-IN',
  },
  USD: {
    code: 'USD',
    symbol: '$',
    pdfSymbol: '$',
    name: 'US Dollar',
    majorUnit: 'Dollars',
    minorUnit: 'Cents',
    decimals: 2,
    locale: 'en-US',
  },
  EUR: {
    code: 'EUR',
    symbol: '€',
    pdfSymbol: 'EUR ',
    name: 'Euro',
    majorUnit: 'Euros',
    minorUnit: 'Cents',
    decimals: 2,
    locale: 'en-IE',
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    pdfSymbol: 'GBP ',
    name: 'British Pound',
    majorUnit: 'Pounds',
    minorUnit: 'Pence',
    decimals: 2,
    locale: 'en-GB',
  },
  AUD: {
    code: 'AUD',
    symbol: 'A$',
    pdfSymbol: 'A$',
    name: 'Australian Dollar',
    majorUnit: 'Australian Dollars',
    minorUnit: 'Cents',
    decimals: 2,
    locale: 'en-AU',
  },
  CAD: {
    code: 'CAD',
    symbol: 'C$',
    pdfSymbol: 'C$',
    name: 'Canadian Dollar',
    majorUnit: 'Canadian Dollars',
    minorUnit: 'Cents',
    decimals: 2,
    locale: 'en-CA',
  },
  SGD: {
    code: 'SGD',
    symbol: 'S$',
    pdfSymbol: 'S$',
    name: 'Singapore Dollar',
    majorUnit: 'Singapore Dollars',
    minorUnit: 'Cents',
    decimals: 2,
    locale: 'en-SG',
  },
  AED: {
    code: 'AED',
    symbol: 'AED',
    pdfSymbol: 'AED ',
    name: 'UAE Dirham',
    majorUnit: 'Dirhams',
    minorUnit: 'Fils',
    decimals: 2,
    locale: 'en-AE',
  },
  JPY: {
    code: 'JPY',
    symbol: '¥',
    pdfSymbol: 'JPY ',
    name: 'Japanese Yen',
    majorUnit: 'Yen',
    minorUnit: '',
    decimals: 0,
    locale: 'en-JP',
  },
  CHF: {
    code: 'CHF',
    symbol: 'CHF',
    pdfSymbol: 'CHF ',
    name: 'Swiss Franc',
    majorUnit: 'Swiss Francs',
    minorUnit: 'Rappen',
    decimals: 2,
    locale: 'en-CH',
  },
};

export const GST_RATES = [0, 5, 12, 18, 28];

export const UNIT_OPTIONS = ['pcs', 'hrs', 'days', 'months', 'kg', 'ltr', 'box', 'service'];

export interface AccentThemeMeta {
  id: InvoiceAccentColor;
  label: string;
  hex: string;
  softHex: string;
  borderHex: string;
  swatchCls: string;
  headerBgCls: string;
  borderTopCls: string;
  accentTextCls: string;
  softBgCls: string;
  softBorderCls: string;
  totalBoxCls: string;
}

export const INVOICE_ACCENT_THEMES: Record<InvoiceAccentColor, AccentThemeMeta> = {
  indigo: {
    id: 'indigo',
    label: 'Indigo',
    hex: '#4f46e5',
    softHex: '#eef2ff',
    borderHex: '#c7d2fe',
    swatchCls: 'bg-indigo-600',
    headerBgCls: 'bg-indigo-600 text-white',
    borderTopCls: 'border-indigo-600',
    accentTextCls: 'text-indigo-700',
    softBgCls: 'bg-indigo-50/70',
    softBorderCls: 'border-indigo-200',
    totalBoxCls: 'bg-indigo-600 text-white',
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald',
    hex: '#059669',
    softHex: '#ecfdf5',
    borderHex: '#a7f3d0',
    swatchCls: 'bg-emerald-600',
    headerBgCls: 'bg-emerald-600 text-white',
    borderTopCls: 'border-emerald-600',
    accentTextCls: 'text-emerald-700',
    softBgCls: 'bg-emerald-50/70',
    softBorderCls: 'border-emerald-200',
    totalBoxCls: 'bg-emerald-600 text-white',
  },
  blue: {
    id: 'blue',
    label: 'Ocean Blue',
    hex: '#2563eb',
    softHex: '#eff6ff',
    borderHex: '#bfdbfe',
    swatchCls: 'bg-blue-600',
    headerBgCls: 'bg-blue-600 text-white',
    borderTopCls: 'border-blue-600',
    accentTextCls: 'text-blue-700',
    softBgCls: 'bg-blue-50/70',
    softBorderCls: 'border-blue-200',
    totalBoxCls: 'bg-blue-600 text-white',
  },
  rose: {
    id: 'rose',
    label: 'Rose',
    hex: '#e11d48',
    softHex: '#fff1f2',
    borderHex: '#fecdd3',
    swatchCls: 'bg-rose-600',
    headerBgCls: 'bg-rose-600 text-white',
    borderTopCls: 'border-rose-600',
    accentTextCls: 'text-rose-700',
    softBgCls: 'bg-rose-50/70',
    softBorderCls: 'border-rose-200',
    totalBoxCls: 'bg-rose-600 text-white',
  },
  amber: {
    id: 'amber',
    label: 'Amber',
    hex: '#d97706',
    softHex: '#fffbeb',
    borderHex: '#fde68a',
    swatchCls: 'bg-amber-600',
    headerBgCls: 'bg-amber-600 text-white',
    borderTopCls: 'border-amber-600',
    accentTextCls: 'text-amber-700',
    softBgCls: 'bg-amber-50/70',
    softBorderCls: 'border-amber-200',
    totalBoxCls: 'bg-amber-600 text-white',
  },
  slate: {
    id: 'slate',
    label: 'Classic Slate',
    hex: '#0f172a',
    softHex: '#f8fafc',
    borderHex: '#cbd5e1',
    swatchCls: 'bg-slate-900',
    headerBgCls: 'bg-slate-900 text-white',
    borderTopCls: 'border-slate-900',
    accentTextCls: 'text-slate-900',
    softBgCls: 'bg-slate-50',
    softBorderCls: 'border-slate-200',
    totalBoxCls: 'bg-slate-900 text-white',
  },
};

export function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d + days);
  const year = dt.getFullYear();
  const month = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createEmptyLineItem(defaultTaxRate = 18): LineItem {
  return {
    id:
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `item-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    description: '',
    code: '',
    quantity: 1,
    unit: 'pcs',
    rate: 0,
    discountType: 'percent',
    discountValue: 0,
    taxRate: defaultTaxRate,
  };
}

export function createDefaultInvoice(
  invoiceNumber = 'INV-2026-001',
  today = getTodayIso()
): InvoiceData {
  return {
    mode: 'india_gst',
    indiaDocType: 'tax_invoice',
    currency: 'INR',
    dateFormat: 'DD/MM/YYYY',
    invoiceNumber,
    issueDate: today,
    dueDate: today ? addDaysIso(today, 15) : '',
    logoDataUrl: '',
    seller: {
      name: '',
      address: '',
      city: '',
      stateCode: '27',
      stateName: 'Maharashtra',
      postalCode: '',
      country: 'India',
      taxId: '',
      taxIdLabel: 'GSTIN',
      email: '',
      phone: '',
    },
    buyer: {
      name: '',
      address: '',
      city: '',
      stateCode: '27',
      stateName: 'Maharashtra',
      postalCode: '',
      country: 'India',
      taxId: '',
      taxIdLabel: 'GSTIN',
      email: '',
      phone: '',
    },
    items: [createEmptyLineItem(18)],
    isExportLut: false,
    reverseCharge: false,
    roundOff: false,
    intlTaxLabel: 'VAT',
    accentColor: 'indigo',
    paymentDetails: '',
    notes: '',
    terms: 'Payment due within 15 days from the invoice date.',
    signatoryLabel: 'Authorized Signatory',
  };
}
