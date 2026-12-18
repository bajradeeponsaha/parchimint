export type ComplianceMode = 'india_gst' | 'international';

export type IndiaDocType = 'tax_invoice' | 'bill_of_supply';

export type CurrencyCode =
  | 'INR'
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'AUD'
  | 'CAD'
  | 'SGD'
  | 'AED'
  | 'JPY'
  | 'CHF';

export type DateFormat = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';

export type DiscountType = 'percent' | 'flat';

export type IntlTaxLabel = 'VAT' | 'Sales Tax' | 'GST' | 'Tax' | 'No Tax';

export type InvoiceAccentColor =
  | 'indigo'
  | 'emerald'
  | 'blue'
  | 'rose'
  | 'amber'
  | 'slate';

export interface PartyDetails {
  name: string;
  address: string;
  city: string;
  stateCode: string;
  stateName: string;
  postalCode: string;
  country: string;
  taxId: string;
  taxIdLabel: string;
  email: string;
  phone: string;
}

export interface LineItem {
  id: string;
  description: string;
  code: string; // HSN/SAC in India mode, SKU/Code in International mode
  quantity: number;
  unit: string;
  rate: number;
  discountType: DiscountType;
  discountValue: number;
  taxRate: number;
}

export interface InvoiceData {
  mode: ComplianceMode;
  indiaDocType: IndiaDocType;
  currency: CurrencyCode;
  dateFormat: DateFormat;
  invoiceNumber: string;
  issueDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  logoDataUrl: string;
  seller: PartyDetails;
  buyer: PartyDetails;
  items: LineItem[];
  isExportLut: boolean;
  reverseCharge: boolean;
  roundOff: boolean;
  intlTaxLabel: IntlTaxLabel;
  accentColor?: InvoiceAccentColor;
  paymentDetails: string;
  notes: string;
  terms: string;
  signatoryLabel: string;
}

export interface ComputedLineItem {
  item: LineItem;
  effectiveTaxRate: number;
  grossAmount: number;
  discountAmount: number;
  taxableAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  intlTaxAmount: number;
  taxAmount: number;
  lineTotal: number;
}

export interface TaxRateGroup {
  taxRate: number;
  taxableAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  intlTaxAmount: number;
  totalTaxAmount: number;
}

export type TaxBreakupMode = 'cgst_sgst' | 'igst' | 'intl_tax' | 'none';

export interface InvoiceTotals {
  lines: ComputedLineItem[];
  taxBreakupMode: TaxBreakupMode;
  grossTotal: number;
  discountTotal: number;
  taxableTotal: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  intlTaxTotal: number;
  taxTotal: number;
  preRoundTotal: number;
  roundOffAmount: number;
  grandTotal: number;
  rateGroups: TaxRateGroup[];
  amountInWords: string;
}
