import { Document, Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { INVOICE_ACCENT_THEMES } from '../domain/constants';
import { formatDateDisplay, formatMoney } from '../domain/formatters';
import type { InvoiceData, InvoiceTotals } from '../domain/types';

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: '#0f172a',
    paddingTop: 28,
    paddingBottom: 32,
    paddingHorizontal: 30,
    lineHeight: 1.35,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1.5,
    borderBottomColor: '#0f172a',
    paddingBottom: 12,
    marginBottom: 12,
  },
  sellerCol: {
    width: '56%',
  },
  metaCol: {
    width: '40%',
    alignItems: 'flex-end',
  },
  logo: {
    maxWidth: 120,
    maxHeight: 46,
    objectFit: 'contain',
    marginBottom: 6,
  },
  docTitle: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: '#0f172a',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  brandName: {
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 2,
  },
  muted: {
    color: '#475569',
    fontSize: 8.5,
  },
  bold: {
    fontFamily: 'Helvetica-Bold',
  },
  metaLine: {
    fontSize: 8.5,
    marginBottom: 2,
    textAlign: 'right',
  },
  badge: {
    marginTop: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
    backgroundColor: '#f1f5f9',
    borderRadius: 3,
    fontSize: 7.5,
    fontFamily: 'Helvetica-Bold',
    color: '#334155',
  },
  billToBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 4,
    padding: 10,
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 7.5,
    fontFamily: 'Helvetica-Bold',
    textTransform: 'uppercase',
    color: '#64748b',
    letterSpacing: 0.6,
    marginBottom: 3,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#0f172a',
    color: '#ffffff',
    paddingVertical: 6,
    paddingHorizontal: 6,
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    borderLeftWidth: 1,
    borderLeftColor: '#e2e8f0',
    borderRightWidth: 1,
    borderRightColor: '#e2e8f0',
    paddingVertical: 6,
    paddingHorizontal: 6,
    fontSize: 8.5,
  },
  colIdx: { width: '5%' },
  colDesc: { width: '33%', paddingRight: 6 },
  colCode: { width: '11%', textAlign: 'left' },
  colQty: { width: '10%', textAlign: 'right' },
  colRate: { width: '14%', textAlign: 'right' },
  colTax: { width: '11%', textAlign: 'right' },
  colAmt: { width: '16%', textAlign: 'right' },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  wordsCol: {
    width: '54%',
    paddingRight: 14,
  },
  totalsCol: {
    width: '44%',
  },
  totalLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
    fontSize: 8.5,
  },
  grandTotalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderRadius: 4,
    paddingVertical: 7,
    paddingHorizontal: 8,
    marginTop: 5,
    fontSize: 10.5,
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
  },
  wordsBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 4,
    padding: 8,
    marginBottom: 8,
  },
  taxSummaryTitle: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    marginTop: 12,
    marginBottom: 4,
    color: '#334155',
  },
  taxTableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    paddingVertical: 4,
    paddingHorizontal: 6,
    fontSize: 7.5,
    fontFamily: 'Helvetica-Bold',
  },
  taxTableRow: {
    flexDirection: 'row',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#cbd5e1',
    paddingVertical: 4,
    paddingHorizontal: 6,
    fontSize: 7.5,
  },
  footerGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  footerLeft: {
    width: '62%',
    paddingRight: 12,
  },
  signatoryCol: {
    width: '34%',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
  },
  signatoryLine: {
    width: 140,
    borderTopWidth: 1,
    borderTopColor: '#64748b',
    marginTop: 28,
    paddingTop: 4,
    textAlign: 'center',
    fontSize: 8,
    color: '#475569',
  },
  pageNumber: {
    position: 'absolute',
    bottom: 14,
    right: 30,
    fontSize: 7.5,
    color: '#94a3b8',
  },
});

function formatPartyAddress(
  party: InvoiceData['seller'],
  isIndia: boolean
): string[] {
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

interface InvoicePdfDocumentProps {
  invoice: InvoiceData;
  totals: InvoiceTotals;
}

export function InvoicePdfDocument({ invoice, totals }: InvoicePdfDocumentProps) {
  const isIndia = invoice.mode === 'india_gst';
  const theme = INVOICE_ACCENT_THEMES[invoice.accentColor ?? 'indigo'];
  const docTitle = isIndia
    ? invoice.indiaDocType === 'bill_of_supply'
      ? 'BILL OF SUPPLY'
      : 'TAX INVOICE'
    : 'INVOICE';

  const taxColHeader =
    totals.taxBreakupMode === 'none'
      ? 'Tax'
      : isIndia
        ? 'GST'
        : invoice.intlTaxLabel;

  const sellerAddressLines = formatPartyAddress(invoice.seller, isIndia);
  const buyerAddressLines = formatPartyAddress(invoice.buyer, isIndia);
  const fmt = (n: number) => formatMoney(n, invoice.currency, { pdfSafe: true });

  const hasValidLogo =
    invoice.logoDataUrl.startsWith('data:image/png') ||
    invoice.logoDataUrl.startsWith('data:image/jpeg') ||
    invoice.logoDataUrl.startsWith('data:image/webp');

  return (
    <Document
      title={`${docTitle} ${invoice.invoiceNumber || ''}`.trim()}
      author={invoice.seller.name || 'Invoice Generator'}
    >
      <Page size="A4" style={[styles.page, { borderTopWidth: 4, borderTopColor: theme.hex }]}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.sellerCol}>
            {hasValidLogo && <Image src={invoice.logoDataUrl} style={styles.logo} />}
            <Text style={styles.brandName}>
              {invoice.seller.name.trim() || 'Your Business Name'}
            </Text>
            {sellerAddressLines.map((line, i) => (
              <Text key={i} style={styles.muted}>
                {line}
              </Text>
            ))}
            {invoice.seller.taxId.trim() ? (
              <Text style={[styles.muted, styles.bold, { marginTop: 2 }]}>
                {isIndia ? 'GSTIN' : invoice.seller.taxIdLabel || 'Tax ID'}:{' '}
                {invoice.seller.taxId.trim().toUpperCase()}
              </Text>
            ) : null}
            {(invoice.seller.email.trim() || invoice.seller.phone.trim()) ? (
              <Text style={[styles.muted, { marginTop: 2 }]}>
                {[invoice.seller.email.trim(), invoice.seller.phone.trim()]
                  .filter(Boolean)
                  .join(' | ')}
              </Text>
            ) : null}
          </View>

          <View style={styles.metaCol}>
            <Text style={[styles.docTitle, { color: theme.hex }]}>{docTitle}</Text>
            <Text style={styles.metaLine}>
              <Text style={styles.bold}>Invoice #: </Text>
              {invoice.invoiceNumber || '—'}
            </Text>
            <Text style={styles.metaLine}>
              <Text style={styles.bold}>Issue Date: </Text>
              {formatDateDisplay(invoice.issueDate, invoice.dateFormat)}
            </Text>
            <Text style={styles.metaLine}>
              <Text style={styles.bold}>Due Date: </Text>
              {formatDateDisplay(invoice.dueDate, invoice.dateFormat)}
            </Text>
            {isIndia && invoice.buyer.stateName ? (
              <Text style={styles.metaLine}>
                <Text style={styles.bold}>Place of Supply: </Text>
                {invoice.buyer.stateName} ({invoice.buyer.stateCode})
              </Text>
            ) : null}
            {isIndia && invoice.reverseCharge ? (
              <Text style={styles.badge}>Reverse Charge: Yes</Text>
            ) : null}
            {isIndia && invoice.isExportLut ? (
              <Text style={styles.badge}>Export Under LUT (Zero-Rated)</Text>
            ) : null}
          </View>
        </View>

        {/* Bill To */}
        <View
          style={[
            styles.billToBox,
            { backgroundColor: theme.softHex, borderColor: theme.borderHex },
          ]}
        >
          <Text style={[styles.sectionLabel, { color: theme.hex }]}>Bill To</Text>
          <Text style={[styles.bold, { fontSize: 10, marginBottom: 2 }]}>
            {invoice.buyer.name.trim() || 'Client / Customer Name'}
          </Text>
          {buyerAddressLines.map((line, i) => (
            <Text key={i} style={styles.muted}>
              {line}
            </Text>
          ))}
          {invoice.buyer.taxId.trim() ? (
            <Text style={[styles.muted, styles.bold, { marginTop: 2 }]}>
              {isIndia ? 'GSTIN' : invoice.buyer.taxIdLabel || 'Tax ID'}:{' '}
              {invoice.buyer.taxId.trim().toUpperCase()}
            </Text>
          ) : null}
          {(invoice.buyer.email.trim() || invoice.buyer.phone.trim()) ? (
            <Text style={[styles.muted, { marginTop: 2 }]}>
              {[invoice.buyer.email.trim(), invoice.buyer.phone.trim()]
                .filter(Boolean)
                .join(' | ')}
            </Text>
          ) : null}
        </View>

        {/* Line Items Table */}
        <View style={[styles.tableHeader, { backgroundColor: theme.hex }]} fixed>
          <Text style={styles.colIdx}>#</Text>
          <Text style={styles.colDesc}>Item &amp; Description</Text>
          <Text style={styles.colCode}>{isIndia ? 'HSN/SAC' : 'Code'}</Text>
          <Text style={styles.colQty}>Qty</Text>
          <Text style={styles.colRate}>Rate</Text>
          <Text style={styles.colTax}>{taxColHeader}</Text>
          <Text style={styles.colAmt}>Amount</Text>
        </View>

        {totals.lines.map((line, idx) => (
          <View key={line.item.id} style={styles.tableRow} wrap={false}>
            <Text style={styles.colIdx}>{idx + 1}</Text>
            <View style={styles.colDesc}>
              <Text style={styles.bold}>
                {line.item.description.trim() || `Item ${idx + 1}`}
              </Text>
              {line.discountAmount > 0 ? (
                <Text style={[styles.muted, { fontSize: 7.5 }]}>
                  Discount: -{fmt(line.discountAmount)}
                </Text>
              ) : null}
            </View>
            <Text style={styles.colCode}>{line.item.code || '—'}</Text>
            <Text style={styles.colQty}>
              {line.item.quantity} {line.item.unit}
            </Text>
            <Text style={styles.colRate}>{fmt(line.item.rate)}</Text>
            <Text style={styles.colTax}>
              {totals.taxBreakupMode === 'none'
                ? '—'
                : `${line.effectiveTaxRate}%`}
            </Text>
            <Text style={[styles.colAmt, styles.bold]}>{fmt(line.lineTotal)}</Text>
          </View>
        ))}

        {/* Totals & Amount in Words */}
        <View style={styles.summaryRow} wrap={false}>
          <View style={styles.wordsCol}>
            <View style={styles.wordsBox}>
              <Text style={styles.sectionLabel}>Amount in Words</Text>
              <Text style={[styles.bold, { fontSize: 8.5 }]}>
                {totals.amountInWords}
              </Text>
            </View>
          </View>

          <View style={styles.totalsCol}>
            <View style={styles.totalLine}>
              <Text style={styles.muted}>Subtotal</Text>
              <Text>{fmt(totals.grossTotal)}</Text>
            </View>
            {totals.discountTotal > 0 ? (
              <View style={styles.totalLine}>
                <Text style={styles.muted}>Discount</Text>
                <Text>-{fmt(totals.discountTotal)}</Text>
              </View>
            ) : null}
            <View style={styles.totalLine}>
              <Text style={styles.muted}>Taxable Value</Text>
              <Text>{fmt(totals.taxableTotal)}</Text>
            </View>

            {totals.taxBreakupMode === 'cgst_sgst' ? (
              <>
                <View style={styles.totalLine}>
                  <Text style={styles.muted}>CGST</Text>
                  <Text>{fmt(totals.cgstTotal)}</Text>
                </View>
                <View style={styles.totalLine}>
                  <Text style={styles.muted}>SGST</Text>
                  <Text>{fmt(totals.sgstTotal)}</Text>
                </View>
              </>
            ) : null}

            {totals.taxBreakupMode === 'igst' ? (
              <View style={styles.totalLine}>
                <Text style={styles.muted}>IGST</Text>
                <Text>{fmt(totals.igstTotal)}</Text>
              </View>
            ) : null}

            {totals.taxBreakupMode === 'intl_tax' ? (
              <View style={styles.totalLine}>
                <Text style={styles.muted}>{invoice.intlTaxLabel}</Text>
                <Text>{fmt(totals.intlTaxTotal)}</Text>
              </View>
            ) : null}

            {invoice.roundOff && totals.roundOffAmount !== 0 ? (
              <View style={styles.totalLine}>
                <Text style={styles.muted}>Round Off</Text>
                <Text>
                  {totals.roundOffAmount > 0 ? '+' : ''}
                  {fmt(totals.roundOffAmount)}
                </Text>
              </View>
            ) : null}

            <View style={[styles.grandTotalBox, { backgroundColor: theme.hex }]}>
              <Text>Grand Total</Text>
              <Text>{fmt(totals.grandTotal)}</Text>
            </View>
          </View>
        </View>

        {/* GST Rate Summary Table */}
        {isIndia &&
        invoice.indiaDocType === 'tax_invoice' &&
        totals.taxBreakupMode !== 'none' &&
        totals.rateGroups.length > 0 ? (
          <View wrap={false}>
            <Text style={styles.taxSummaryTitle}>GST Tax Summary</Text>
            <View style={styles.taxTableHeader}>
              <Text style={{ width: '16%' }}>GST Rate</Text>
              <Text style={{ width: '24%', textAlign: 'right' }}>Taxable Amt</Text>
              {totals.taxBreakupMode === 'cgst_sgst' ? (
                <>
                  <Text style={{ width: '20%', textAlign: 'right' }}>CGST</Text>
                  <Text style={{ width: '20%', textAlign: 'right' }}>SGST</Text>
                </>
              ) : (
                <Text style={{ width: '40%', textAlign: 'right' }}>IGST</Text>
              )}
              <Text style={{ width: '20%', textAlign: 'right' }}>Total Tax</Text>
            </View>
            {totals.rateGroups.map((g) => (
              <View key={g.taxRate} style={styles.taxTableRow}>
                <Text style={{ width: '16%' }}>{g.taxRate}%</Text>
                <Text style={{ width: '24%', textAlign: 'right' }}>
                  {fmt(g.taxableAmount)}
                </Text>
                {totals.taxBreakupMode === 'cgst_sgst' ? (
                  <>
                    <Text style={{ width: '20%', textAlign: 'right' }}>
                      {fmt(g.cgstAmount)}
                    </Text>
                    <Text style={{ width: '20%', textAlign: 'right' }}>
                      {fmt(g.sgstAmount)}
                    </Text>
                  </>
                ) : (
                  <Text style={{ width: '40%', textAlign: 'right' }}>
                    {fmt(g.igstAmount)}
                  </Text>
                )}
                <Text style={{ width: '20%', textAlign: 'right', fontFamily: 'Helvetica-Bold' }}>
                  {fmt(g.totalTaxAmount)}
                </Text>
              </View>
            ))}
          </View>
        ) : null}

        {/* Footer: Payment, Notes, Terms & Signatory */}
        <View style={styles.footerGrid} wrap={false}>
          <View style={styles.footerLeft}>
            {invoice.paymentDetails.trim() ? (
              <View style={{ marginBottom: 8 }}>
                <Text style={styles.sectionLabel}>Payment Details</Text>
                <Text style={styles.muted}>{invoice.paymentDetails.trim()}</Text>
              </View>
            ) : null}
            {invoice.notes.trim() ? (
              <View style={{ marginBottom: 8 }}>
                <Text style={styles.sectionLabel}>Notes</Text>
                <Text style={styles.muted}>{invoice.notes.trim()}</Text>
              </View>
            ) : null}
            {invoice.terms.trim() ? (
              <View>
                <Text style={styles.sectionLabel}>Terms &amp; Conditions</Text>
                <Text style={styles.muted}>{invoice.terms.trim()}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.signatoryCol}>
            <Text style={[styles.muted, styles.bold]}>
              For {invoice.seller.name.trim() || 'Authorized Issuer'}
            </Text>
            <Text style={styles.signatoryLine}>
              {invoice.signatoryLabel.trim() || 'Authorized Signatory'}
            </Text>
          </View>
        </View>

        <Text
          style={styles.pageNumber}
          render={({ pageNumber, totalPages }) =>
            `Page ${pageNumber} of ${totalPages}`
          }
          fixed
        />
      </Page>
    </Document>
  );
}
