import { z } from 'zod';
import { INDIAN_STATES } from './constants';

const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const GST_INV_NUM_REGEX = /^[A-Za-z0-9/-]*$/;

export interface GstinValidationResult {
  valid: boolean;
  message?: string;
}

export function validateGSTIN(gstin: string, expectedStateCode?: string): GstinValidationResult {
  const normalized = gstin.trim().toUpperCase();
  if (!normalized) {
    return { valid: true };
  }
  if (normalized.length !== 15) {
    return { valid: false, message: 'GSTIN must be exactly 15 characters.' };
  }
  if (!GSTIN_REGEX.test(normalized)) {
    return {
      valid: false,
      message: 'Invalid GSTIN format (expected e.g. 27AAPFU0939F1ZV).',
    };
  }
  const statePrefix = normalized.slice(0, 2);
  const stateExists = INDIAN_STATES.some((s) => s.code === statePrefix);
  if (!stateExists) {
    return {
      valid: false,
      message: `Unknown GST state code "${statePrefix}" in GSTIN.`,
    };
  }
  if (expectedStateCode && statePrefix !== expectedStateCode) {
    return {
      valid: false,
      message: `GSTIN starts with state code ${statePrefix}, which differs from selected state (${expectedStateCode}).`,
    };
  }
  return { valid: true };
}

export function validateInvoiceNumberGST(invoiceNumber: string): GstinValidationResult {
  const trimmed = invoiceNumber.trim();
  if (!trimmed) {
    return { valid: false, message: 'Invoice number is required.' };
  }
  if (trimmed.length > 16) {
    return {
      valid: false,
      message: 'Under Indian GST rules, invoice numbers must not exceed 16 characters.',
    };
  }
  if (!GST_INV_NUM_REGEX.test(trimmed)) {
    return {
      valid: false,
      message: 'GST invoice numbers may only contain letters, numbers, "-" and "/".',
    };
  }
  return { valid: true };
}

const PartySchema = z.object({
  name: z.string().default(''),
  address: z.string().default(''),
  city: z.string().default(''),
  stateCode: z.string().default(''),
  stateName: z.string().default(''),
  postalCode: z.string().default(''),
  country: z.string().default(''),
  taxId: z.string().default(''),
  taxIdLabel: z.string().default('Tax ID'),
  email: z.string().default(''),
  phone: z.string().default(''),
});

const LineItemSchema = z.object({
  id: z.string().min(1),
  description: z.string().default(''),
  code: z.string().default(''),
  quantity: z.number().finite().min(0).default(1),
  unit: z.string().default('pcs'),
  rate: z.number().finite().min(0).default(0),
  discountType: z.enum(['percent', 'flat']).default('percent'),
  discountValue: z.number().finite().min(0).default(0),
  taxRate: z.number().finite().min(0).max(100).default(0),
});

export const InvoiceDataSchema = z.object({
  mode: z.enum(['india_gst', 'international']),
  indiaDocType: z.enum(['tax_invoice', 'bill_of_supply']),
  currency: z.enum(['INR', 'USD', 'EUR', 'GBP', 'AUD', 'CAD', 'SGD', 'AED', 'JPY', 'CHF']),
  dateFormat: z.enum(['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD']),
  invoiceNumber: z.string().default('INV-2026-001'),
  issueDate: z.string().default(''),
  dueDate: z.string().default(''),
  logoDataUrl: z.string().default(''),
  seller: PartySchema,
  buyer: PartySchema,
  items: z.array(LineItemSchema).min(1),
  isExportLut: z.boolean().default(false),
  reverseCharge: z.boolean().default(false),
  roundOff: z.boolean().default(false),
  intlTaxLabel: z.enum(['VAT', 'Sales Tax', 'GST', 'Tax', 'No Tax']).default('VAT'),
  accentColor: z
    .enum(['indigo', 'emerald', 'blue', 'rose', 'amber', 'slate'])
    .default('indigo'),
  paymentDetails: z.string().default(''),
  notes: z.string().default(''),
  terms: z.string().default(''),
  signatoryLabel: z.string().default('Authorized Signatory'),
});
