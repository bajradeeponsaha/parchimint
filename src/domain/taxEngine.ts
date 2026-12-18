import { CURRENCIES } from './constants';
import { amountToWords } from './numberToWords';
import type {
  ComputedLineItem,
  InvoiceData,
  InvoiceTotals,
  TaxBreakupMode,
  TaxRateGroup,
} from './types';

export function roundMoney(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function resolveTaxBreakupMode(invoice: InvoiceData): TaxBreakupMode {
  if (invoice.mode === 'india_gst') {
    if (invoice.indiaDocType === 'bill_of_supply' || invoice.isExportLut) {
      return 'none';
    }
    const sellerState = invoice.seller.stateCode.trim();
    const buyerState = invoice.buyer.stateCode.trim();
    if (sellerState && buyerState && sellerState === buyerState) {
      return 'cgst_sgst';
    }
    return 'igst';
  }

  if (invoice.intlTaxLabel === 'No Tax') {
    return 'none';
  }
  return 'intl_tax';
}

export function calculateInvoiceTotals(invoice: InvoiceData): InvoiceTotals {
  const decimals = CURRENCIES[invoice.currency]?.decimals ?? 2;
  const taxBreakupMode = resolveTaxBreakupMode(invoice);

  let grossTotal = 0;
  let discountTotal = 0;
  let taxableTotal = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;
  let intlTaxTotal = 0;

  const groupMap = new Map<number, TaxRateGroup>();

  const lines: ComputedLineItem[] = invoice.items.map((item) => {
    const qty = Math.max(0, Number.isFinite(item.quantity) ? item.quantity : 0);
    const rate = Math.max(0, Number.isFinite(item.rate) ? item.rate : 0);
    const grossAmount = roundMoney(qty * rate, decimals);

    const rawDiscount = Math.max(0, Number.isFinite(item.discountValue) ? item.discountValue : 0);
    const discountAmount =
      item.discountType === 'percent'
        ? roundMoney(grossAmount * (Math.min(100, rawDiscount) / 100), decimals)
        : roundMoney(Math.min(grossAmount, rawDiscount), decimals);

    const taxableAmount = roundMoney(Math.max(0, grossAmount - discountAmount), decimals);

    const effectiveTaxRate =
      taxBreakupMode === 'none'
        ? 0
        : Math.max(0, Math.min(100, Number.isFinite(item.taxRate) ? item.taxRate : 0));

    const taxAmount = roundMoney(taxableAmount * (effectiveTaxRate / 100), decimals);

    let cgstAmount = 0;
    let sgstAmount = 0;
    let igstAmount = 0;
    let intlTaxAmount = 0;

    if (taxBreakupMode === 'cgst_sgst') {
      cgstAmount = roundMoney(taxAmount / 2, decimals);
      sgstAmount = roundMoney(taxAmount - cgstAmount, decimals);
    } else if (taxBreakupMode === 'igst') {
      igstAmount = taxAmount;
    } else if (taxBreakupMode === 'intl_tax') {
      intlTaxAmount = taxAmount;
    }

    const lineTotal = roundMoney(taxableAmount + taxAmount, decimals);

    grossTotal = roundMoney(grossTotal + grossAmount, decimals);
    discountTotal = roundMoney(discountTotal + discountAmount, decimals);
    taxableTotal = roundMoney(taxableTotal + taxableAmount, decimals);
    cgstTotal = roundMoney(cgstTotal + cgstAmount, decimals);
    sgstTotal = roundMoney(sgstTotal + sgstAmount, decimals);
    igstTotal = roundMoney(igstTotal + igstAmount, decimals);
    intlTaxTotal = roundMoney(intlTaxTotal + intlTaxAmount, decimals);

    const existingGroup = groupMap.get(effectiveTaxRate) ?? {
      taxRate: effectiveTaxRate,
      taxableAmount: 0,
      cgstAmount: 0,
      sgstAmount: 0,
      igstAmount: 0,
      intlTaxAmount: 0,
      totalTaxAmount: 0,
    };

    existingGroup.taxableAmount = roundMoney(existingGroup.taxableAmount + taxableAmount, decimals);
    existingGroup.cgstAmount = roundMoney(existingGroup.cgstAmount + cgstAmount, decimals);
    existingGroup.sgstAmount = roundMoney(existingGroup.sgstAmount + sgstAmount, decimals);
    existingGroup.igstAmount = roundMoney(existingGroup.igstAmount + igstAmount, decimals);
    existingGroup.intlTaxAmount = roundMoney(existingGroup.intlTaxAmount + intlTaxAmount, decimals);
    existingGroup.totalTaxAmount = roundMoney(existingGroup.totalTaxAmount + taxAmount, decimals);
    groupMap.set(effectiveTaxRate, existingGroup);

    return {
      item,
      effectiveTaxRate,
      grossAmount,
      discountAmount,
      taxableAmount,
      cgstAmount,
      sgstAmount,
      igstAmount,
      intlTaxAmount,
      taxAmount,
      lineTotal,
    };
  });

  const taxTotal = roundMoney(cgstTotal + sgstTotal + igstTotal + intlTaxTotal, decimals);
  const preRoundTotal = roundMoney(taxableTotal + taxTotal, decimals);

  let roundOffAmount = 0;
  let grandTotal = preRoundTotal;
  if (invoice.roundOff && decimals > 0) {
    grandTotal = Math.round(preRoundTotal);
    roundOffAmount = roundMoney(grandTotal - preRoundTotal, decimals);
  }

  const rateGroups = Array.from(groupMap.values()).sort((a, b) => a.taxRate - b.taxRate);
  const amountInWords = amountToWords(grandTotal, invoice.currency, invoice.mode);

  return {
    lines,
    taxBreakupMode,
    grossTotal,
    discountTotal,
    taxableTotal,
    cgstTotal,
    sgstTotal,
    igstTotal,
    intlTaxTotal,
    taxTotal,
    preRoundTotal,
    roundOffAmount,
    grandTotal,
    rateGroups,
    amountInWords,
  };
}
