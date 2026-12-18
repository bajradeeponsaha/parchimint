import type { InvoiceData, InvoiceTotals } from '../domain/types';

export async function downloadInvoicePdf(
  invoice: InvoiceData,
  totals: InvoiceTotals
): Promise<void> {
  const [{ pdf }, { InvoicePdfDocument }] = await Promise.all([
    import('@react-pdf/renderer'),
    import('./InvoicePdfDocument'),
  ]);

  const blob = await pdf(
    InvoicePdfDocument({ invoice, totals })
  ).toBlob();

  const safeNumber = (invoice.invoiceNumber || 'draft')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_');

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `Invoice_${safeNumber}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
}
