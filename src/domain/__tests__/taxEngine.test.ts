import { describe, expect, it } from 'vitest';
import { createDefaultInvoice } from '../constants';
import { formatDateDisplay, formatMoney, incrementInvoiceNumber } from '../formatters';
import { amountToWords } from '../numberToWords';
import { calculateInvoiceTotals } from '../taxEngine';
import { validateGSTIN, validateInvoiceNumberGST } from '../validators';

describe('India GST calculation engine', () => {
  it('splits tax 50/50 into CGST and SGST when seller and buyer states match', () => {
    const inv = createDefaultInvoice();
    inv.mode = 'india_gst';
    inv.seller.stateCode = '27';
    inv.buyer.stateCode = '27';
    inv.items = [
      {
        id: '1',
        description: 'Consulting',
        code: '998314',
        quantity: 2,
        unit: 'hrs',
        rate: 1000,
        discountType: 'percent',
        discountValue: 10,
        taxRate: 18,
      },
    ];

    const totals = calculateInvoiceTotals(inv);
    expect(totals.taxBreakupMode).toBe('cgst_sgst');
    expect(totals.grossTotal).toBe(2000);
    expect(totals.discountTotal).toBe(200);
    expect(totals.taxableTotal).toBe(1800);
    expect(totals.cgstTotal).toBe(162);
    expect(totals.sgstTotal).toBe(162);
    expect(totals.igstTotal).toBe(0);
    expect(totals.grandTotal).toBe(2124);
  });

  it('applies IGST when seller and buyer states differ', () => {
    const inv = createDefaultInvoice();
    inv.mode = 'india_gst';
    inv.seller.stateCode = '27'; // Maharashtra
    inv.buyer.stateCode = '29'; // Karnataka
    inv.items = [
      {
        id: '1',
        description: 'Software License',
        code: '997331',
        quantity: 1,
        unit: 'pcs',
        rate: 5000,
        discountType: 'flat',
        discountValue: 0,
        taxRate: 18,
      },
    ];

    const totals = calculateInvoiceTotals(inv);
    expect(totals.taxBreakupMode).toBe('igst');
    expect(totals.cgstTotal).toBe(0);
    expect(totals.sgstTotal).toBe(0);
    expect(totals.igstTotal).toBe(900);
    expect(totals.grandTotal).toBe(5900);
  });

  it('avoids penny drift on odd CGST+SGST tax amounts', () => {
    const inv = createDefaultInvoice();
    inv.seller.stateCode = '27';
    inv.buyer.stateCode = '27';
    inv.items = [
      {
        id: '1',
        description: 'Item',
        code: '9983',
        quantity: 1,
        unit: 'pcs',
        rate: 100.05,
        discountType: 'percent',
        discountValue: 0,
        taxRate: 5,
      },
    ];

    const totals = calculateInvoiceTotals(inv);
    expect(totals.taxTotal).toBe(5);
    expect(totals.cgstTotal + totals.sgstTotal).toBe(totals.taxTotal);
  });

  it('zeros tax for Bill of Supply and Export LUT', () => {
    const inv = createDefaultInvoice();
    inv.indiaDocType = 'bill_of_supply';
    inv.items[0].rate = 1500;
    inv.items[0].taxRate = 18;

    const bosTotals = calculateInvoiceTotals(inv);
    expect(bosTotals.taxBreakupMode).toBe('none');
    expect(bosTotals.taxTotal).toBe(0);
    expect(bosTotals.grandTotal).toBe(1500);

    inv.indiaDocType = 'tax_invoice';
    inv.isExportLut = true;
    const lutTotals = calculateInvoiceTotals(inv);
    expect(lutTotals.taxBreakupMode).toBe('none');
    expect(lutTotals.taxTotal).toBe(0);
  });

  it('applies round-off cleanly when enabled', () => {
    const inv = createDefaultInvoice();
    inv.roundOff = true;
    inv.seller.stateCode = '27';
    inv.buyer.stateCode = '29';
    inv.items = [
      {
        id: '1',
        description: 'Service',
        code: '9983',
        quantity: 1,
        unit: 'pcs',
        rate: 100.3,
        discountType: 'percent',
        discountValue: 0,
        taxRate: 18,
      },
    ];

    const totals = calculateInvoiceTotals(inv);
    expect(totals.preRoundTotal).toBe(118.35);
    expect(totals.grandTotal).toBe(118);
    expect(totals.roundOffAmount).toBe(-0.35);
  });
});

describe('International calculation engine', () => {
  it('computes VAT/Sales tax and honors No Tax mode', () => {
    const inv = createDefaultInvoice();
    inv.mode = 'international';
    inv.currency = 'USD';
    inv.intlTaxLabel = 'VAT';
    inv.items = [
      {
        id: '1',
        description: 'Design Sprint',
        code: 'DES-01',
        quantity: 1,
        unit: 'service',
        rate: 2500,
        discountType: 'flat',
        discountValue: 250,
        taxRate: 20,
      },
    ];

    const totals = calculateInvoiceTotals(inv);
    expect(totals.taxBreakupMode).toBe('intl_tax');
    expect(totals.taxableTotal).toBe(2250);
    expect(totals.intlTaxTotal).toBe(450);
    expect(totals.grandTotal).toBe(2700);

    inv.intlTaxLabel = 'No Tax';
    const noTaxTotals = calculateInvoiceTotals(inv);
    expect(noTaxTotals.taxBreakupMode).toBe('none');
    expect(noTaxTotals.grandTotal).toBe(2250);
  });
});

describe('Validators & Formatters', () => {
  it('validates Indian GSTIN format and state code match', () => {
    expect(validateGSTIN('')).toEqual({ valid: true });
    expect(validateGSTIN('27AAPFU0939F1ZV', '27')).toEqual({ valid: true });
    expect(validateGSTIN('27AAPFU0939F1ZV', '29').valid).toBe(false);
    expect(validateGSTIN('INVALID').valid).toBe(false);
  });

  it('validates GST invoice number constraints', () => {
    expect(validateInvoiceNumberGST('INV-2026/001').valid).toBe(true);
    expect(validateInvoiceNumberGST('12345678901234567').valid).toBe(false);
    expect(validateInvoiceNumberGST('INV#001').valid).toBe(false);
  });

  it('converts amounts to Indian and International words accurately', () => {
    expect(amountToWords(124500.5, 'INR', 'india_gst')).toBe(
      'Rupees One Lakh Twenty Four Thousand Five Hundred and Fifty Paise Only'
    );
    expect(amountToWords(1250000, 'USD', 'international')).toBe(
      'Dollars One Million Two Hundred Fifty Thousand Only'
    );
  });

  it('formats money, dates, and increments invoice numbers', () => {
    expect(formatMoney(125000, 'INR')).toContain('1,25,000.00');
    expect(formatMoney(125000, 'INR', { pdfSafe: true })).toBe('Rs.1,25,000.00');
    expect(formatDateDisplay('2026-12-18', 'DD/MM/YYYY')).toBe('18/12/2026');
    expect(formatDateDisplay('2026-12-18', 'MM/DD/YYYY')).toBe('12/18/2026');
    expect(incrementInvoiceNumber('INV-2026-009')).toBe('INV-2026-010');
  });
});
