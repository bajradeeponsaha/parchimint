import { INVOICE_ACCENT_THEMES } from '../domain/constants';
import { formatDateDisplay, formatMoney } from '../domain/formatters';
import type { InvoiceData, InvoiceTotals } from '../domain/types';

interface InvoicePreviewProps {
  invoice: InvoiceData;
  totals: InvoiceTotals;
}

function formatAddressLines(party: InvoiceData['seller'], isIndia: boolean): string[] {
  const lines: string[] = [];
  if (party.address.trim()) lines.push(party.address.trim());
  const cityStatePin = [
    party.city.trim(),
    isIndia && party.stateName
      ? `${party.stateName} (${party.stateCode})`
      : party.stateName.trim(),
    party.postalCode.trim(),
  ]
    .filter(Boolean)
    .join(', ');
  if (cityStatePin) lines.push(cityStatePin);
  if (party.country.trim()) lines.push(party.country.trim());
  return lines;
}

export function InvoicePreview({ invoice, totals }: InvoicePreviewProps) {
  const isIndia = invoice.mode === 'india_gst';
  const theme = INVOICE_ACCENT_THEMES[invoice.accentColor ?? 'indigo'];
  const docTitle = isIndia
    ? invoice.indiaDocType === 'bill_of_supply'
      ? 'BILL OF SUPPLY'
      : 'TAX INVOICE'
    : 'INVOICE';

  const fmt = (n: number) => formatMoney(n, invoice.currency);
  const sellerLines = formatAddressLines(invoice.seller, isIndia);
  const buyerLines = formatAddressLines(invoice.buyer, isIndia);

  return (
    <div
      className={`print-area bg-white text-slate-900 border border-slate-200 rounded-xl shadow-lg shadow-slate-900/5 border-t-4 ${theme.borderTopCls} p-6 sm:p-8 text-xs leading-relaxed`}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-slate-200 pb-5 mb-5">
        <div className="space-y-0.5 max-w-xs text-left">
          {invoice.logoDataUrl ? (
            <img
              src={invoice.logoDataUrl}
              alt="Business logo"
              className="max-h-12 max-w-[140px] object-contain mb-2"
            />
          ) : null}
          <div className="text-base font-bold tracking-tight text-slate-950">
            {invoice.seller.name.trim() || 'Your Business Name'}
          </div>
          {sellerLines.map((line, idx) => (
            <div key={idx} className="text-slate-600 whitespace-pre-line">
              {line}
            </div>
          ))}
          {invoice.seller.taxId.trim() ? (
            <div className="font-medium text-slate-900 pt-0.5">
              {isIndia ? 'GSTIN' : invoice.seller.taxIdLabel || 'Tax ID'}:{' '}
              <span className="font-mono tabular-nums text-[11px]">
                {invoice.seller.taxId.trim().toUpperCase()}
              </span>
            </div>
          ) : null}
          {(invoice.seller.email.trim() || invoice.seller.phone.trim()) ? (
            <div className="text-slate-500">
              {[invoice.seller.email.trim(), invoice.seller.phone.trim()]
                .filter(Boolean)
                .join(' • ')}
            </div>
          ) : null}
        </div>

        <div className="sm:text-right space-y-1">
          <div className={`text-xl font-bold tracking-tight ${theme.accentTextCls}`}>
            {docTitle}
          </div>
          <div className="font-mono tabular-nums">
            <span className="font-sans font-medium text-slate-500">Invoice #:</span>{' '}
            <span className="font-semibold text-slate-950">
              {invoice.invoiceNumber || '—'}
            </span>
          </div>
          <div className="font-mono tabular-nums">
            <span className="font-sans font-medium text-slate-500">Issue Date:</span>{' '}
            <span>{formatDateDisplay(invoice.issueDate, invoice.dateFormat)}</span>
          </div>
          <div className="font-mono tabular-nums">
            <span className="font-sans font-medium text-slate-500">Due Date:</span>{' '}
            <span>{formatDateDisplay(invoice.dueDate, invoice.dateFormat)}</span>
          </div>
          {isIndia && invoice.buyer.stateName ? (
            <div>
              <span className="font-medium text-slate-500">Place of Supply:</span>{' '}
              <span>
                {invoice.buyer.stateName} ({invoice.buyer.stateCode})
              </span>
            </div>
          ) : null}
          {(isIndia && (invoice.reverseCharge || invoice.isExportLut)) ? (
            <div className="flex flex-wrap sm:justify-end gap-2 pt-1 text-[11px] font-medium">
              {invoice.reverseCharge ? (
                <span className="border border-amber-200 bg-amber-50 text-amber-800 px-2 py-0.5 rounded-full">
                  Reverse Charge: Yes
                </span>
              ) : null}
              {invoice.isExportLut ? (
                <span className="border border-emerald-200 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">
                  Export Under LUT (0%)
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* Bill To */}
      <div
        className={`${theme.softBgCls} border ${theme.softBorderCls} rounded-xl p-4 mb-5 text-left`}
      >
        <div
          className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${theme.accentTextCls}`}
        >
          Bill To
        </div>
        <div className="font-bold text-sm text-slate-950">
          {invoice.buyer.name.trim() || 'Client / Customer Name'}
        </div>
        {buyerLines.map((line, idx) => (
          <div key={idx} className="text-slate-600 whitespace-pre-line">
            {line}
          </div>
        ))}
        {invoice.buyer.taxId.trim() ? (
          <div className="font-medium text-slate-900 pt-0.5">
            {isIndia ? 'GSTIN' : invoice.buyer.taxIdLabel || 'Tax ID'}:{' '}
            <span className="font-mono tabular-nums text-[11px]">
              {invoice.buyer.taxId.trim().toUpperCase()}
            </span>
          </div>
        ) : null}
        {(invoice.buyer.email.trim() || invoice.buyer.phone.trim()) ? (
          <div className="text-slate-500">
            {[invoice.buyer.email.trim(), invoice.buyer.phone.trim()]
              .filter(Boolean)
              .join(' • ')}
          </div>
        ) : null}
      </div>

      {/* Line Items */}
      <div className="overflow-x-auto border border-slate-200 rounded-xl overflow-hidden">
        <table className="w-full border-collapse">
          <thead>
            <tr className={`${theme.headerBgCls} text-[11px] uppercase tracking-wider`}>
              <th className="py-2.5 px-3 text-left font-semibold">#</th>
              <th className="py-2.5 px-3 text-left font-semibold">Item &amp; Description</th>
              <th className="py-2.5 px-3 text-left font-semibold">
                {isIndia ? 'HSN/SAC' : 'Code'}
              </th>
              <th className="py-2.5 px-3 text-right font-semibold">Qty</th>
              <th className="py-2.5 px-3 text-right font-semibold">Rate</th>
              <th className="py-2.5 px-3 text-right font-semibold">
                {totals.taxBreakupMode === 'none'
                  ? 'Tax'
                  : isIndia
                    ? 'GST'
                    : invoice.intlTaxLabel}
              </th>
              <th className="py-2.5 px-3 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {totals.lines.map((line, idx) => (
              <tr key={line.item.id} className="hover:bg-slate-50/70">
                <td className="py-2.5 px-3 align-top text-slate-400 font-mono tabular-nums">
                  {idx + 1}
                </td>
                <td className="py-2.5 px-3 align-top text-left">
                  <div className="font-semibold text-slate-900">
                    {line.item.description.trim() || `Item ${idx + 1}`}
                  </div>
                  {line.discountAmount > 0 ? (
                    <div className="text-[11px] text-amber-700 font-mono tabular-nums">
                      Discount: -{fmt(line.discountAmount)}
                    </div>
                  ) : null}
                </td>
                <td className="py-2.5 px-3 align-top text-slate-500 font-mono tabular-nums">
                  {line.item.code || '—'}
                </td>
                <td className="py-2.5 px-3 align-top text-right whitespace-nowrap font-mono tabular-nums">
                  {line.item.quantity} {line.item.unit}
                </td>
                <td className="py-2.5 px-3 align-top text-right whitespace-nowrap font-mono tabular-nums">
                  {fmt(line.item.rate)}
                </td>
                <td className="py-2.5 px-3 align-top text-right whitespace-nowrap font-mono tabular-nums">
                  {totals.taxBreakupMode === 'none' ? '—' : `${line.effectiveTaxRate}%`}
                </td>
                <td className="py-2.5 px-3 align-top text-right font-bold whitespace-nowrap font-mono tabular-nums text-slate-950">
                  {fmt(line.lineTotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary & Words */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 mt-5">
        <div className="sm:col-span-7 text-left">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">
              Amount in Words
            </div>
            <div className="font-semibold text-slate-800">{totals.amountInWords}</div>
          </div>
        </div>

        <div className="sm:col-span-5 space-y-1.5 font-mono tabular-nums">
          <div className="flex justify-between text-slate-600 px-1">
            <span className="font-sans">Subtotal</span>
            <span>{fmt(totals.grossTotal)}</span>
          </div>
          {totals.discountTotal > 0 ? (
            <div className="flex justify-between text-amber-700 px-1">
              <span className="font-sans">Discount</span>
              <span>-{fmt(totals.discountTotal)}</span>
            </div>
          ) : null}
          <div className="flex justify-between text-slate-600 px-1">
            <span className="font-sans">Taxable Value</span>
            <span>{fmt(totals.taxableTotal)}</span>
          </div>

          {totals.taxBreakupMode === 'cgst_sgst' ? (
            <>
              <div className="flex justify-between text-slate-600 px-1">
                <span className="font-sans">CGST</span>
                <span>{fmt(totals.cgstTotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600 px-1">
                <span className="font-sans">SGST</span>
                <span>{fmt(totals.sgstTotal)}</span>
              </div>
            </>
          ) : null}

          {totals.taxBreakupMode === 'igst' ? (
            <div className="flex justify-between text-slate-600 px-1">
              <span className="font-sans">IGST</span>
              <span>{fmt(totals.igstTotal)}</span>
            </div>
          ) : null}

          {totals.taxBreakupMode === 'intl_tax' ? (
            <div className="flex justify-between text-slate-600 px-1">
              <span className="font-sans">{invoice.intlTaxLabel}</span>
              <span>{fmt(totals.intlTaxTotal)}</span>
            </div>
          ) : null}

          {invoice.roundOff && totals.roundOffAmount !== 0 ? (
            <div className="flex justify-between text-slate-600 px-1">
              <span className="font-sans">Round Off</span>
              <span>
                {totals.roundOffAmount > 0 ? '+' : ''}
                {fmt(totals.roundOffAmount)}
              </span>
            </div>
          ) : null}

          <div
            className={`flex justify-between items-center rounded-xl px-3 py-2.5 font-bold text-sm mt-2 ${theme.totalBoxCls}`}
          >
            <span className="font-sans">Grand Total</span>
            <span>{fmt(totals.grandTotal)}</span>
          </div>
        </div>
      </div>

      {/* GST Rate Breakup */}
      {isIndia &&
      invoice.indiaDocType === 'tax_invoice' &&
      totals.taxBreakupMode !== 'none' &&
      totals.rateGroups.length > 0 ? (
        <div className="mt-5 text-left">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            GST Tax Summary
          </div>
          <div className="overflow-x-auto border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full border-collapse text-[11px] font-mono tabular-nums">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-sans">
                  <th className="py-1.5 px-2.5 text-left border-b border-slate-200 font-semibold">
                    Rate
                  </th>
                  <th className="py-1.5 px-2.5 text-right border-b border-slate-200 font-semibold">
                    Taxable Amt
                  </th>
                  {totals.taxBreakupMode === 'cgst_sgst' ? (
                    <>
                      <th className="py-1.5 px-2.5 text-right border-b border-slate-200 font-semibold">
                        CGST
                      </th>
                      <th className="py-1.5 px-2.5 text-right border-b border-slate-200 font-semibold">
                        SGST
                      </th>
                    </>
                  ) : (
                    <th className="py-1.5 px-2.5 text-right border-b border-slate-200 font-semibold">
                      IGST
                    </th>
                  )}
                  <th className="py-1.5 px-2.5 text-right border-b border-slate-200 font-semibold">
                    Total Tax
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {totals.rateGroups.map((g) => (
                  <tr key={g.taxRate}>
                    <td className="py-1.5 px-2.5">{g.taxRate}%</td>
                    <td className="py-1.5 px-2.5 text-right">{fmt(g.taxableAmount)}</td>
                    {totals.taxBreakupMode === 'cgst_sgst' ? (
                      <>
                        <td className="py-1.5 px-2.5 text-right">{fmt(g.cgstAmount)}</td>
                        <td className="py-1.5 px-2.5 text-right">{fmt(g.sgstAmount)}</td>
                      </>
                    ) : (
                      <td className="py-1.5 px-2.5 text-right">{fmt(g.igstAmount)}</td>
                    )}
                    <td className="py-1.5 px-2.5 text-right font-semibold">
                      {fmt(g.totalTaxAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {/* Footer */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 mt-6 pt-5 border-t border-slate-200">
        <div className="sm:col-span-8 space-y-2.5 text-left">
          {invoice.paymentDetails.trim() ? (
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Payment Details
              </div>
              <div className="text-slate-600 whitespace-pre-line">
                {invoice.paymentDetails.trim()}
              </div>
            </div>
          ) : null}
          {invoice.notes.trim() ? (
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Notes
              </div>
              <div className="text-slate-600 whitespace-pre-line">
                {invoice.notes.trim()}
              </div>
            </div>
          ) : null}
          {invoice.terms.trim() ? (
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Terms &amp; Conditions
              </div>
              <div className="text-slate-600 whitespace-pre-line">
                {invoice.terms.trim()}
              </div>
            </div>
          ) : null}
        </div>

        <div className="sm:col-span-4 flex flex-col justify-end items-start sm:items-end">
          <div className="text-slate-700 font-semibold mb-8">
            For {invoice.seller.name.trim() || 'Authorized Issuer'}
          </div>
          <div className="border-t border-slate-400 pt-1 text-slate-600 w-36 text-center">
            {invoice.signatoryLabel.trim() || 'Authorized Signatory'}
          </div>
        </div>
      </div>
    </div>
  );
}
