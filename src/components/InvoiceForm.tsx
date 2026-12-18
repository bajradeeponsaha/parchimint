import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  CreditCard,
  Globe2,
  ImagePlus,
  Package,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  UploadCloud,
  UserCheck,
  X,
} from 'lucide-react';
import {
  CURRENCIES,
  GST_RATES,
  INDIAN_STATES,
  UNIT_OPTIONS,
  addDaysIso,
  createEmptyLineItem,
  getTodayIso,
} from '../domain/constants';
import { formatMoney } from '../domain/formatters';
import type {
  ComplianceMode,
  CurrencyCode,
  DateFormat,
  IndiaDocType,
  IntlTaxLabel,
  InvoiceData,
  InvoiceTotals,
  LineItem,
  PartyDetails,
} from '../domain/types';
import { validateGSTIN, validateInvoiceNumberGST } from '../domain/validators';

interface InvoiceFormProps {
  invoice: InvoiceData;
  totals: InvoiceTotals;
  onChange: (updater: (prev: InvoiceData) => InvoiceData) => void;
  onFocusSection?: (sectionId: string) => void;
}

const inputCls =
  'w-full h-10 px-3 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 transition-all duration-150';
const textareaCls =
  'w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700/80 text-sm text-slate-900 dark:text-slate-50 placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 transition-all duration-150';
const labelCls = 'block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5';
const panelCls =
  'scroll-mt-20 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden';
const panelHeaderCls =
  'px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90 flex flex-wrap items-center justify-between gap-3';
const btnPrimaryCls =
  'h-9 px-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm shadow-indigo-500/20 transition-all duration-150 cursor-pointer active:scale-[0.99]';

const DUE_PRESETS = [
  { label: 'Same Day', days: 0 },
  { label: 'Net 7', days: 7 },
  { label: 'Net 15', days: 15 },
  { label: 'Net 30', days: 30 },
  { label: 'Net 45', days: 45 },
];

const TERMS_PRESETS = [
  {
    label: 'Net 15 Days',
    text: 'Payment due within 15 days from the invoice date. Late payments may attract 1.5% monthly interest.',
  },
  {
    label: 'Net 30 Days',
    text: 'Payment due within 30 days of receipt. Please include the invoice number in your payment reference.',
  },
  {
    label: 'Due on Receipt',
    text: 'Payment is due immediately upon receipt of this invoice.',
  },
  {
    label: '50% Advance',
    text: '50% advance upon confirmation and 50% upon final delivery.',
  },
];

function ModernToggleChip({
  id,
  label,
  checked,
  onChange,
  activeCls = 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300',
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  activeCls?: string;
}) {
  return (
    <label
      htmlFor={id}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium cursor-pointer select-none transition-all duration-150 ${
        checked
          ? activeCls
          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
      }`}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-3.5 w-3.5 rounded border-slate-300 dark:border-slate-600 accent-indigo-600 cursor-pointer"
      />
      <span>{label}</span>
    </label>
  );
}

async function convertLogoToPngDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const maxWidth = 360;
        const maxHeight = 140;
        const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function InvoiceForm({
  invoice,
  totals,
  onChange,
  onFocusSection,
}: InvoiceFormProps) {
  const [logoError, setLogoError] = useState<string>('');
  const [isDraggingLogo, setIsDraggingLogo] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const lastAddedIdRef = useRef<string | null>(null);
  const descRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const isIndia = invoice.mode === 'india_gst';

  useEffect(() => {
    if (!lastAddedIdRef.current) return;
    const el = descRefs.current[lastAddedIdRef.current];
    if (el) {
      el.focus();
      lastAddedIdRef.current = null;
    }
  }, [invoice.items.length]);

  const toggleSection = (key: string) => {
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const sellerGstinStatus = isIndia
    ? validateGSTIN(invoice.seller.taxId, invoice.seller.stateCode)
    : { valid: true };
  const buyerGstinStatus = isIndia
    ? validateGSTIN(invoice.buyer.taxId, invoice.buyer.stateCode)
    : { valid: true };
  const invNumStatus = isIndia
    ? validateInvoiceNumberGST(invoice.invoiceNumber)
    : { valid: true };

  const getSuggestedStateFromGstin = (gstin: string, currentCode: string) => {
    const trimmed = gstin.trim().toUpperCase();
    if (trimmed.length < 2) return null;
    const prefix = trimmed.slice(0, 2);
    if (prefix === currentCode) return null;
    return INDIAN_STATES.find((s) => s.code === prefix) ?? null;
  };

  const sellerSuggestedState = isIndia
    ? getSuggestedStateFromGstin(invoice.seller.taxId, invoice.seller.stateCode)
    : null;
  const buyerSuggestedState = isIndia
    ? getSuggestedStateFromGstin(invoice.buyer.taxId, invoice.buyer.stateCode)
    : null;

  const handleModeSwitch = (mode: ComplianceMode) => {
    onChange((prev) => ({
      ...prev,
      mode,
      currency:
        mode === 'india_gst'
          ? 'INR'
          : prev.currency === 'INR'
            ? 'USD'
            : prev.currency,
      dateFormat: mode === 'india_gst' ? 'DD/MM/YYYY' : prev.dateFormat,
      seller: {
        ...prev.seller,
        country:
          mode === 'india_gst'
            ? 'India'
            : prev.seller.country === 'India'
              ? ''
              : prev.seller.country,
        taxIdLabel:
          mode === 'india_gst'
            ? 'GSTIN'
            : prev.seller.taxIdLabel === 'GSTIN'
              ? 'VAT ID'
              : prev.seller.taxIdLabel,
      },
      buyer: {
        ...prev.buyer,
        country:
          mode === 'india_gst'
            ? 'India'
            : prev.buyer.country === 'India'
              ? ''
              : prev.buyer.country,
        taxIdLabel:
          mode === 'india_gst'
            ? 'GSTIN'
            : prev.buyer.taxIdLabel === 'GSTIN'
              ? 'VAT ID'
              : prev.buyer.taxIdLabel,
      },
    }));
  };

  const updateParty = (role: 'seller' | 'buyer', patch: Partial<PartyDetails>) => {
    onChange((prev) => ({
      ...prev,
      [role]: { ...prev[role], ...patch },
    }));
  };

  const handleIndiaStateChange = (role: 'seller' | 'buyer', stateCode: string) => {
    const found = INDIAN_STATES.find((s) => s.code === stateCode);
    updateParty(role, {
      stateCode,
      stateName: found ? found.name : '',
    });
  };

  const updateItem = (id: string, patch: Partial<LineItem>) => {
    onChange((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const addItem = () => {
    const defaultTax = isIndia
      ? invoice.indiaDocType === 'bill_of_supply' || invoice.isExportLut
        ? 0
        : 18
      : invoice.intlTaxLabel === 'No Tax'
        ? 0
        : 10;
    const newItem = createEmptyLineItem(defaultTax);
    lastAddedIdRef.current = newItem.id;
    onChange((prev) => ({
      ...prev,
      items: [...prev.items, newItem],
    }));
  };

  const duplicateItem = (source: LineItem) => {
    const cloned: LineItem = {
      ...createEmptyLineItem(source.taxRate),
      description: source.description,
      code: source.code,
      quantity: source.quantity,
      unit: source.unit,
      rate: source.rate,
      discountType: source.discountType,
      discountValue: source.discountValue,
      taxRate: source.taxRate,
    };
    onChange((prev) => {
      const idx = prev.items.findIndex((i) => i.id === source.id);
      if (idx === -1) return { ...prev, items: [...prev.items, cloned] };
      const next = [...prev.items];
      next.splice(idx + 1, 0, cloned);
      return { ...prev, items: next };
    });
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    onChange((prev) => {
      const target = index + direction;
      if (target < 0 || target >= prev.items.length) return prev;
      const next = [...prev.items];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, items: next };
    });
  };

  const removeItem = (id: string) => {
    onChange((prev) => {
      if (prev.items.length <= 1) return prev;
      return {
        ...prev,
        items: prev.items.filter((item) => item.id !== id),
      };
    });
  };

  const processLogoFile = async (file: File) => {
    setLogoError('');
    if (!file.type.startsWith('image/')) {
      setLogoError('Please choose an image file (PNG, JPG, WebP, or SVG).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setLogoError('Image must be smaller than 2 MB.');
      return;
    }
    try {
      const dataUrl = await convertLogoToPngDataUrl(file);
      onChange((prev) => ({ ...prev, logoDataUrl: dataUrl }));
    } catch (err) {
      setLogoError(err instanceof Error ? err.message : 'Failed to process logo.');
    }
  };

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await processLogoFile(file);
  };

  const handleLogoDrop = async (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDraggingLogo(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processLogoFile(file);
    }
  };

  const applyDuePreset = (days: number) => {
    const baseDate = invoice.issueDate || getTodayIso();
    onChange((prev) => ({
      ...prev,
      issueDate: prev.issueDate || baseDate,
      dueDate: addDaysIso(baseDate, days),
    }));
  };

  const activeTaxSummary =
    totals.taxBreakupMode === 'cgst_sgst'
      ? `Intra-State (${invoice.seller.stateName || 'Origin'} → ${invoice.buyer.stateName || 'Dest'}): CGST + SGST`
      : totals.taxBreakupMode === 'igst'
        ? `Inter-State (${invoice.seller.stateName || 'Origin'} → ${invoice.buyer.stateName || 'Dest'}): IGST 100%`
        : invoice.isExportLut && isIndia
          ? 'Export Under LUT: Zero-Rated (0% GST)'
          : isIndia && invoice.indiaDocType === 'bill_of_supply'
            ? 'Bill of Supply: No GST Charged'
            : totals.taxBreakupMode === 'none'
              ? 'No Tax Applied'
              : `International (${invoice.currency}): ${invoice.intlTaxLabel}`;

  return (
    <div className="space-y-6">
      {/* 01. Region & Invoice Settings */}
      <section
        id="section-settings"
        onFocus={() => onFocusSection?.('section-settings')}
        className={panelCls}
      >
        <div className={panelHeaderCls}>
          <div className="flex items-center gap-2.5 text-left">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Region &amp; Invoice Settings
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Tax regime, currency, dates &amp; branding
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className="inline-flex p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 gap-1"
              role="group"
              aria-label="Compliance mode"
            >
              <button
                type="button"
                onClick={() => handleModeSwitch('india_gst')}
                className={`h-8 px-3 rounded-lg text-xs font-semibold transition-all duration-150 cursor-pointer ${
                  isIndia
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                India (GST)
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('international')}
                className={`h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all duration-150 cursor-pointer ${
                  !isIndia
                    ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Globe2 className="w-3.5 h-3.5" strokeWidth={2} />
                <span>International</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => toggleSection('settings')}
              aria-label={collapsed.settings ? 'Expand settings' : 'Collapse settings'}
              className="h-8 w-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {collapsed.settings ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronUp className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Active Tax Rule Strip */}
        <div className="px-5 py-2.5 border-b border-slate-200/80 dark:border-slate-800 bg-gradient-to-r from-indigo-50/70 via-sky-50/50 to-transparent dark:from-indigo-950/30 dark:via-sky-950/20 dark:to-transparent flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            <Sparkles className="w-3.5 h-3.5" strokeWidth={2} />
            Active Tax Rule
          </span>
          <span className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-white/90 dark:bg-slate-800 border border-indigo-200/60 dark:border-indigo-800/60 font-mono text-xs text-slate-800 dark:text-slate-100 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
            <span>{activeTaxSummary}</span>
          </span>
        </div>

        {!collapsed.settings ? (
          <div className="p-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {isIndia ? (
                <div>
                  <label htmlFor="indiaDocType" className={labelCls}>
                    Document Type
                  </label>
                  <select
                    id="indiaDocType"
                    className={inputCls}
                    value={invoice.indiaDocType}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        indiaDocType: e.target.value as IndiaDocType,
                      }))
                    }
                  >
                    <option value="tax_invoice">Tax Invoice (GST)</option>
                    <option value="bill_of_supply">Bill of Supply (Exempt)</option>
                  </select>
                </div>
              ) : (
                <div>
                  <label htmlFor="intlTaxLabel" className={labelCls}>
                    Tax Type Label
                  </label>
                  <select
                    id="intlTaxLabel"
                    className={inputCls}
                    value={invoice.intlTaxLabel}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        intlTaxLabel: e.target.value as IntlTaxLabel,
                      }))
                    }
                  >
                    <option value="VAT">VAT</option>
                    <option value="Sales Tax">Sales Tax</option>
                    <option value="GST">GST</option>
                    <option value="Tax">Tax</option>
                    <option value="No Tax">No Tax (Zero)</option>
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="currency" className={labelCls}>
                  Currency
                </label>
                <select
                  id="currency"
                  className={inputCls}
                  value={invoice.currency}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      currency: e.target.value as CurrencyCode,
                    }))
                  }
                >
                  {Object.values(CURRENCIES).map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} ({c.symbol}) — {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="dateFormat" className={labelCls}>
                  Date Format
                </label>
                <select
                  id="dateFormat"
                  className={inputCls}
                  value={invoice.dateFormat}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      dateFormat: e.target.value as DateFormat,
                    }))
                  }
                >
                  <option value="DD/MM/YYYY">DD/MM/YYYY (India/UK/EU)</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY (US)</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD (ISO)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="invoiceNumber" className={labelCls}>
                  Invoice Number
                </label>
                <input
                  id="invoiceNumber"
                  type="text"
                  className={`${inputCls} font-mono tabular-nums`}
                  value={invoice.invoiceNumber}
                  placeholder="INV-2026-001"
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, invoiceNumber: e.target.value }))
                  }
                />
                {!invNumStatus.valid && invNumStatus.message ? (
                  <p className="mt-1.5 text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                    <span>{invNumStatus.message}</span>
                  </p>
                ) : null}
              </div>

              <div>
                <label htmlFor="issueDate" className={labelCls}>
                  Issue Date
                </label>
                <input
                  id="issueDate"
                  type="date"
                  className={`${inputCls} font-mono tabular-nums`}
                  value={invoice.issueDate}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, issueDate: e.target.value }))
                  }
                />
              </div>

              <div>
                <label htmlFor="dueDate" className={labelCls}>
                  Due Date
                </label>
                <input
                  id="dueDate"
                  type="date"
                  className={`${inputCls} font-mono tabular-nums`}
                  value={invoice.dueDate}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, dueDate: e.target.value }))
                  }
                />
              </div>
            </div>

            {/* Quick Due Date Preset Chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mr-1">
                Due Preset:
              </span>
              {DUE_PRESETS.map((preset) => {
                const baseDate = invoice.issueDate || getTodayIso();
                const expectedDue = addDaysIso(baseDate, preset.days);
                const isSelected = invoice.dueDate === expectedDue;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyDuePreset(preset.days)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/60 dark:hover:text-indigo-300'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Drag & Drop Logo Upload + Compliance Toggles */}
            <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              <div className="md:col-span-6">
                {invoice.logoDataUrl ? (
                  <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-10 px-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0">
                        <img
                          src={invoice.logoDataUrl}
                          alt="Uploaded business logo"
                          className="max-h-8 max-w-[90px] object-contain"
                        />
                      </div>
                      <div className="text-xs min-w-0">
                        <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                          Business Logo Active
                        </div>
                        <div className="text-[11px] text-emerald-600 dark:text-emerald-400">
                          Ready for PDF
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <label className="h-8 px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 inline-flex items-center gap-1 cursor-pointer">
                        <ImagePlus className="w-3.5 h-3.5 text-indigo-500" />
                        <span>Change</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          className="sr-only"
                          onChange={handleLogoUpload}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => onChange((prev) => ({ ...prev, logoDataUrl: '' }))}
                        aria-label="Remove logo"
                        className="h-8 w-8 rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingLogo(true);
                    }}
                    onDragLeave={() => setIsDraggingLogo(false)}
                    onDrop={handleLogoDrop}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border border-dashed transition-all cursor-pointer ${
                      isDraggingLogo
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40'
                        : 'border-slate-300 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-950/40 hover:border-indigo-400 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                      <UploadCloud className="w-4 h-4" strokeWidth={2} />
                    </div>
                    <div className="text-left">
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        Upload Business Logo
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Drag &amp; drop or click (PNG, JPG, SVG &lt; 2MB)
                      </div>
                    </div>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      className="sr-only"
                      onChange={handleLogoUpload}
                    />
                  </label>
                )}
                {logoError ? (
                  <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{logoError}</p>
                ) : null}
              </div>

              <div className="md:col-span-6 flex flex-wrap items-center md:justify-end gap-2">
                {isIndia ? (
                  <>
                    <ModernToggleChip
                      id="toggle-reverse-charge"
                      label="Reverse Charge"
                      checked={invoice.reverseCharge}
                      onChange={(next) =>
                        onChange((prev) => ({ ...prev, reverseCharge: next }))
                      }
                      activeCls="bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300"
                    />
                    <ModernToggleChip
                      id="toggle-export-lut"
                      label="Export (LUT / 0%)"
                      checked={invoice.isExportLut}
                      onChange={(next) =>
                        onChange((prev) => ({ ...prev, isExportLut: next }))
                      }
                      activeCls="bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300"
                    />
                  </>
                ) : null}

                <ModernToggleChip
                  id="toggle-round-off"
                  label="Round Off Total"
                  checked={invoice.roundOff}
                  onChange={(next) =>
                    onChange((prev) => ({ ...prev, roundOff: next }))
                  }
                />
              </div>
            </div>
          </div>
        ) : null}
      </section>

      {/* 02 & 03. Seller & Buyer Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* 02. Seller */}
        <section
          id="section-seller"
          onFocus={() => onFocusSection?.('section-seller')}
          className={panelCls}
        >
          <div className={panelHeaderCls}>
            <div className="flex items-center gap-2.5 text-left">
              <div className="w-8 h-8 rounded-xl bg-sky-100 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4" strokeWidth={2} />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  From (Your Business)
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Sender identity &amp; tax registration
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => toggleSection('seller')}
              aria-label={collapsed.seller ? 'Expand seller' : 'Collapse seller'}
              className="h-8 w-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {collapsed.seller ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronUp className="w-4 h-4" />
              )}
            </button>
          </div>

          {!collapsed.seller ? (
            <div className="p-5 space-y-4">
              <div>
                <label htmlFor="sellerName" className={labelCls}>
                  Business / Legal Name
                </label>
                <input
                  id="sellerName"
                  type="text"
                  className={inputCls}
                  placeholder="Acme Studio Pvt. Ltd."
                  value={invoice.seller.name}
                  onChange={(e) => updateParty('seller', { name: e.target.value })}
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="sellerTaxId"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    {isIndia
                      ? 'GSTIN (15-digit, optional)'
                      : invoice.seller.taxIdLabel || 'Tax / VAT ID'}
                  </label>
                  {isIndia && invoice.seller.taxId.trim() && sellerGstinStatus.valid ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-3 h-3" strokeWidth={2.25} />
                      <span>Valid GSTIN</span>
                    </span>
                  ) : null}
                </div>
                <div className="flex gap-2">
                  {!isIndia ? (
                    <input
                      type="text"
                      aria-label="Seller Tax ID Label"
                      className={`${inputCls} w-28 shrink-0`}
                      value={invoice.seller.taxIdLabel}
                      placeholder="VAT ID"
                      onChange={(e) => updateParty('seller', { taxIdLabel: e.target.value })}
                    />
                  ) : null}
                  <input
                    id="sellerTaxId"
                    type="text"
                    className={`${inputCls} uppercase font-mono text-xs tabular-nums`}
                    placeholder={isIndia ? '27AAPFU0939F1ZV' : 'Tax / VAT Number'}
                    value={invoice.seller.taxId}
                    onChange={(e) => updateParty('seller', { taxId: e.target.value })}
                  />
                </div>
                {!sellerGstinStatus.valid && sellerGstinStatus.message ? (
                  <div className="mt-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-700 dark:text-amber-300 space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                      <span>{sellerGstinStatus.message}</span>
                    </div>
                    {sellerSuggestedState ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleIndiaStateChange('seller', sellerSuggestedState.code)
                        }
                        className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-900/60 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-900 cursor-pointer"
                      >
                        Sync state to {sellerSuggestedState.code} — {sellerSuggestedState.name}
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div>
                <label htmlFor="sellerAddress" className={labelCls}>
                  Street Address
                </label>
                <textarea
                  id="sellerAddress"
                  rows={2}
                  className={textareaCls}
                  placeholder="Building, Street, Area"
                  value={invoice.seller.address}
                  onChange={(e) => updateParty('seller', { address: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sellerCity" className={labelCls}>
                    City
                  </label>
                  <input
                    id="sellerCity"
                    type="text"
                    className={inputCls}
                    placeholder="Mumbai"
                    value={invoice.seller.city}
                    onChange={(e) => updateParty('seller', { city: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="sellerPostal" className={labelCls}>
                    {isIndia ? 'PIN Code' : 'Postal / ZIP'}
                  </label>
                  <input
                    id="sellerPostal"
                    type="text"
                    className={`${inputCls} font-mono tabular-nums`}
                    placeholder={isIndia ? '400001' : '10001'}
                    value={invoice.seller.postalCode}
                    onChange={(e) => updateParty('seller', { postalCode: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sellerState" className={labelCls}>
                    {isIndia ? 'State (Origin)' : 'State / Region'}
                  </label>
                  {isIndia ? (
                    <select
                      id="sellerState"
                      className={inputCls}
                      value={invoice.seller.stateCode}
                      onChange={(e) => handleIndiaStateChange('seller', e.target.value)}
                    >
                      {INDIAN_STATES.map((s) => (
                        <option key={s.code} value={s.code}>
                          {s.code} — {s.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id="sellerState"
                      type="text"
                      className={inputCls}
                      value={invoice.seller.stateName}
                      onChange={(e) => updateParty('seller', { stateName: e.target.value })}
                    />
                  )}
                </div>
                <div>
                  <label htmlFor="sellerCountry" className={labelCls}>
                    Country
                  </label>
                  <input
                    id="sellerCountry"
                    type="text"
                    className={inputCls}
                    value={invoice.seller.country}
                    onChange={(e) => updateParty('seller', { country: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="sellerEmail" className={labelCls}>
                    Email
                  </label>
                  <input
                    id="sellerEmail"
                    type="email"
                    className={inputCls}
                    placeholder="billing@company.com"
                    value={invoice.seller.email}
                    onChange={(e) => updateParty('seller', { email: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="sellerPhone" className={labelCls}>
                    Phone
                  </label>
                  <input
                    id="sellerPhone"
                    type="tel"
                    className={`${inputCls} font-mono tabular-nums`}
                    placeholder="+91 98200 00000"
                    value={invoice.seller.phone}
                    onChange={(e) => updateParty('seller', { phone: e.target.value })}
                  />
                </div>
              </div>
            </div>
          ) : null}
        </section>

        {/* 03. Buyer */}
        <section
          id="section-buyer"
          onFocus={() => onFocusSection?.('section-buyer')}
          className={panelCls}
        >
          <div className={panelHeaderCls}>
            <div className="flex items-center gap-2.5 text-left">
              <div className="w-8 h-8 rounded-xl bg-teal-100 dark:bg-teal-950/70 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4" strokeWidth={2} />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                  Bill To (Customer)
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Client details &amp; place of supply
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {isIndia && invoice.buyer.stateCode !== invoice.seller.stateCode ? (
                <button
                  type="button"
                  onClick={() => handleIndiaStateChange('buyer', invoice.seller.stateCode)}
                  className="px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-[11px] font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-100 transition-colors cursor-pointer"
                >
                  Match State ({invoice.seller.stateCode})
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => toggleSection('buyer')}
                aria-label={collapsed.buyer ? 'Expand buyer' : 'Collapse buyer'}
                className="h-8 w-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                {collapsed.buyer ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronUp className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {!collapsed.buyer ? (
            <div className="p-5 space-y-4">
              <div>
                <label htmlFor="buyerName" className={labelCls}>
                  Client / Company Name
                </label>
                <input
                  id="buyerName"
                  type="text"
                  className={inputCls}
                  placeholder="Client Organization / Name"
                  value={invoice.buyer.name}
                  onChange={(e) => updateParty('buyer', { name: e.target.value })}
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="buyerTaxId"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    {isIndia
                      ? 'Customer GSTIN (optional for B2C)'
                      : invoice.buyer.taxIdLabel || 'Customer Tax / VAT ID'}
                  </label>
                  {isIndia && invoice.buyer.taxId.trim() && buyerGstinStatus.valid ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-3 h-3" strokeWidth={2.25} />
                      <span>Valid GSTIN</span>
                    </span>
                  ) : null}
                </div>
                <div className="flex gap-2">
                  {!isIndia ? (
                    <input
                      type="text"
                      aria-label="Buyer Tax ID Label"
                      className={`${inputCls} w-28 shrink-0`}
                      value={invoice.buyer.taxIdLabel}
                      placeholder="VAT ID"
                      onChange={(e) => updateParty('buyer', { taxIdLabel: e.target.value })}
                    />
                  ) : null}
                  <input
                    id="buyerTaxId"
                    type="text"
                    className={`${inputCls} uppercase font-mono text-xs tabular-nums`}
                    placeholder={isIndia ? '29AABCU9603R1ZM' : 'Optional Tax / VAT ID'}
                    value={invoice.buyer.taxId}
                    onChange={(e) => updateParty('buyer', { taxId: e.target.value })}
                  />
                </div>
                {!buyerGstinStatus.valid && buyerGstinStatus.message ? (
                  <div className="mt-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-700 dark:text-amber-300 space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
                      <span>{buyerGstinStatus.message}</span>
                    </div>
                    {buyerSuggestedState ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleIndiaStateChange('buyer', buyerSuggestedState.code)
                        }
                        className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-900/60 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-900 cursor-pointer"
                      >
                        Sync state to {buyerSuggestedState.code} — {buyerSuggestedState.name}
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>

              <div>
                <label htmlFor="buyerAddress" className={labelCls}>
                  Street Address
                </label>
                <textarea
                  id="buyerAddress"
                  rows={2}
                  className={textareaCls}
                  placeholder="Client street address"
                  value={invoice.buyer.address}
                  onChange={(e) => updateParty('buyer', { address: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="buyerCity" className={labelCls}>
                    City
                  </label>
                  <input
                    id="buyerCity"
                    type="text"
                    className={inputCls}
                    placeholder="Bengaluru"
                    value={invoice.buyer.city}
                    onChange={(e) => updateParty('buyer', { city: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="buyerPostal" className={labelCls}>
                    {isIndia ? 'PIN Code' : 'Postal / ZIP'}
                  </label>
                  <input
                    id="buyerPostal"
                    type="text"
                    className={`${inputCls} font-mono tabular-nums`}
                    placeholder={isIndia ? '560001' : 'EC2N 4BQ'}
                    value={invoice.buyer.postalCode}
                    onChange={(e) => updateParty('buyer', { postalCode: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="buyerState" className={labelCls}>
                    {isIndia ? 'Place of Supply (State)' : 'State / Region'}
                  </label>
                  {isIndia ? (
                    <select
                      id="buyerState"
                      className={inputCls}
                      value={invoice.buyer.stateCode}
                      onChange={(e) => handleIndiaStateChange('buyer', e.target.value)}
                    >
                      {INDIAN_STATES.map((s) => (
                        <option key={s.code} value={s.code}>
                          {s.code} — {s.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      id="buyerState"
                      type="text"
                      className={inputCls}
                      value={invoice.buyer.stateName}
                      onChange={(e) => updateParty('buyer', { stateName: e.target.value })}
                    />
                  )}
                </div>
                <div>
                  <label htmlFor="buyerCountry" className={labelCls}>
                    Country
                  </label>
                  <input
                    id="buyerCountry"
                    type="text"
                    className={inputCls}
                    value={invoice.buyer.country}
                    onChange={(e) => updateParty('buyer', { country: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="buyerEmail" className={labelCls}>
                    Email
                  </label>
                  <input
                    id="buyerEmail"
                    type="email"
                    className={inputCls}
                    placeholder="accounts@client.com"
                    value={invoice.buyer.email}
                    onChange={(e) => updateParty('buyer', { email: e.target.value })}
                  />
                </div>
                <div>
                  <label htmlFor="buyerPhone" className={labelCls}>
                    Phone
                  </label>
                  <input
                    id="buyerPhone"
                    type="tel"
                    className={`${inputCls} font-mono tabular-nums`}
                    placeholder="+91 99000 00000"
                    value={invoice.buyer.phone}
                    onChange={(e) => updateParty('buyer', { phone: e.target.value })}
                  />
                </div>
              </div>
            </div>
          ) : null}
        </section>
      </div>

      {/* 04. Line Items Ledger */}
      <section
        id="section-items"
        onFocus={() => onFocusSection?.('section-items')}
        className={panelCls}
      >
        <div className={panelHeaderCls}>
          <div className="flex items-center gap-2.5 text-left">
            <div className="w-8 h-8 rounded-xl bg-violet-100 dark:bg-violet-950/70 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
              <Package className="w-4 h-4" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Line Items ({invoice.items.length})
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Products, services, discounts &amp; tax slabs
              </p>
            </div>
          </div>

          <button type="button" onClick={addItem} className={btnPrimaryCls}>
            <Plus className="w-4 h-4" strokeWidth={2} />
            <span>Add Item</span>
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {invoice.items.map((item, idx) => {
            const computed = totals.lines[idx];
            return (
              <div
                key={item.id}
                className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 p-4 space-y-3.5 hover:border-violet-300 dark:hover:border-violet-800/80 transition-all duration-150"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-violet-100 dark:bg-violet-950/80 text-[11px] font-mono font-semibold text-violet-700 dark:text-violet-300 tabular-nums">
                      #{String(idx + 1).padStart(2, '0')}
                    </span>
                    {computed ? (
                      <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        Taxable: {formatMoney(computed.taxableAmount, invoice.currency)}
                        {computed.taxAmount > 0
                          ? ` + Tax: ${formatMoney(computed.taxAmount, invoice.currency)}`
                          : ''}
                      </span>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono text-xs font-bold text-slate-900 dark:text-slate-50 tabular-nums mr-1">
                      {formatMoney(computed?.lineTotal ?? 0, invoice.currency)}
                    </span>

                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      title="Move up"
                      aria-label={`Move item ${idx + 1} up`}
                      className="h-8 w-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>

                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === invoice.items.length - 1}
                      title="Move down"
                      aria-label={`Move item ${idx + 1} down`}
                      className="h-8 w-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>

                    <button
                      type="button"
                      onClick={() => duplicateItem(item)}
                      title="Duplicate row"
                      aria-label={`Duplicate item ${idx + 1}`}
                      className="h-8 w-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      disabled={invoice.items.length <= 1}
                      title="Remove row"
                      aria-label={`Remove item ${idx + 1}`}
                      className="h-8 w-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                  <div className="sm:col-span-8">
                    <label htmlFor={`item-desc-${item.id}`} className={labelCls}>
                      Item / Service Description
                    </label>
                    <input
                      ref={(el) => {
                        descRefs.current[item.id] = el;
                      }}
                      id={`item-desc-${item.id}`}
                      type="text"
                      className={inputCls}
                      placeholder="e.g., Web Design & Consulting"
                      value={item.description}
                      onChange={(e) =>
                        updateItem(item.id, { description: e.target.value })
                      }
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label htmlFor={`item-code-${item.id}`} className={labelCls}>
                      {isIndia ? 'HSN / SAC Code' : 'SKU / Item Code'}
                    </label>
                    <input
                      id={`item-code-${item.id}`}
                      type="text"
                      className={`${inputCls} font-mono tabular-nums`}
                      placeholder={isIndia ? '998314' : 'Optional'}
                      value={item.code}
                      onChange={(e) => updateItem(item.id, { code: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-12 gap-3.5">
                  <div className="sm:col-span-2">
                    <label htmlFor={`item-qty-${item.id}`} className={labelCls}>
                      Qty
                    </label>
                    <input
                      id={`item-qty-${item.id}`}
                      type="number"
                      min="0"
                      step="any"
                      className={`${inputCls} font-mono tabular-nums text-right`}
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(item.id, {
                          quantity: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor={`item-unit-${item.id}`} className={labelCls}>
                      Unit
                    </label>
                    <select
                      id={`item-unit-${item.id}`}
                      className={inputCls}
                      value={item.unit}
                      onChange={(e) => updateItem(item.id, { unit: e.target.value })}
                    >
                      {UNIT_OPTIONS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-3">
                    <label htmlFor={`item-rate-${item.id}`} className={labelCls}>
                      Rate ({CURRENCIES[invoice.currency].symbol})
                    </label>
                    <input
                      id={`item-rate-${item.id}`}
                      type="number"
                      min="0"
                      step="any"
                      className={`${inputCls} font-mono tabular-nums text-right`}
                      value={item.rate}
                      onChange={(e) =>
                        updateItem(item.id, {
                          rate: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                    />
                  </div>
                  <div className="sm:col-span-3">
                    <label htmlFor={`item-discount-${item.id}`} className={labelCls}>
                      Discount
                    </label>
                    <div className="flex">
                      <input
                        id={`item-discount-${item.id}`}
                        type="number"
                        min="0"
                        step="any"
                        className={`${inputCls} rounded-r-none border-r-0 font-mono tabular-nums text-right`}
                        value={item.discountValue}
                        onChange={(e) =>
                          updateItem(item.id, {
                            discountValue: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                      />
                      <select
                        aria-label="Discount type"
                        className="h-10 rounded-r-xl border border-slate-200 dark:border-slate-700/80 bg-slate-100 dark:bg-slate-800 px-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/25 cursor-pointer"
                        value={item.discountType}
                        onChange={(e) =>
                          updateItem(item.id, {
                            discountType: e.target.value as 'percent' | 'flat',
                          })
                        }
                      >
                        <option value="percent">%</option>
                        <option value="flat">{CURRENCIES[invoice.currency].symbol}</option>
                      </select>
                    </div>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor={`item-tax-${item.id}`} className={labelCls}>
                      {isIndia ? 'GST %' : `${invoice.intlTaxLabel} %`}
                    </label>
                    {isIndia ? (
                      <select
                        id={`item-tax-${item.id}`}
                        disabled={totals.taxBreakupMode === 'none'}
                        className={`${inputCls} font-mono tabular-nums disabled:bg-slate-100 dark:disabled:bg-slate-900 disabled:text-slate-400`}
                        value={GST_RATES.includes(item.taxRate) ? item.taxRate : 'custom'}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val !== 'custom') {
                            updateItem(item.id, { taxRate: Number(val) });
                          }
                        }}
                      >
                        {GST_RATES.map((r) => (
                          <option key={r} value={r}>
                            {r}%
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        id={`item-tax-${item.id}`}
                        type="number"
                        min="0"
                        max="100"
                        step="any"
                        disabled={totals.taxBreakupMode === 'none'}
                        className={`${inputCls} font-mono tabular-nums text-right disabled:bg-slate-100 dark:disabled:bg-slate-900 disabled:text-slate-400`}
                        value={item.taxRate}
                        onChange={(e) =>
                          updateItem(item.id, {
                            taxRate: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                          })
                        }
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={addItem}
            className="w-full py-2.5 rounded-xl border border-dashed border-violet-300 dark:border-violet-800 bg-violet-50/40 dark:bg-violet-950/20 hover:bg-violet-50 dark:hover:bg-violet-950/40 text-violet-700 dark:text-violet-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2} />
            <span>Add Another Line Item</span>
          </button>
        </div>

        {/* Colorful Summary Ledger Footer */}
        <div className="border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/90 grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200/80 dark:divide-slate-800">
          <div className="px-4 py-3 text-left">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Subtotal
            </div>
            <div className="text-sm font-mono font-bold tabular-nums text-slate-800 dark:text-slate-100">
              {formatMoney(totals.grossTotal, invoice.currency)}
            </div>
          </div>
          <div className="px-4 py-3 text-left">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Discount
            </div>
            <div className="text-sm font-mono font-bold tabular-nums text-amber-600 dark:text-amber-400">
              -{formatMoney(totals.discountTotal, invoice.currency)}
            </div>
          </div>
          <div className="px-4 py-3 text-left">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Tax
            </div>
            <div className="text-sm font-mono font-bold tabular-nums text-sky-600 dark:text-sky-400">
              {formatMoney(totals.taxTotal, invoice.currency)}
            </div>
          </div>
          <div className="px-4 py-3 text-left bg-indigo-50/50 dark:bg-indigo-950/30">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Grand Total
            </div>
            <div className="text-sm font-mono font-bold tabular-nums text-indigo-700 dark:text-indigo-300">
              {formatMoney(totals.grandTotal, invoice.currency)}
            </div>
          </div>
        </div>
      </section>

      {/* 05. Payment, Notes & Terms */}
      <section
        id="section-payment"
        onFocus={() => onFocusSection?.('section-payment')}
        className={panelCls}
      >
        <div className={panelHeaderCls}>
          <div className="flex items-center gap-2.5 text-left">
            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <CreditCard className="w-4 h-4" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
                Payment Details, Notes &amp; Signatory
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Bank/UPI info, customer notes &amp; legal terms
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleSection('payment')}
            aria-label={collapsed.payment ? 'Expand payment' : 'Collapse payment'}
            className="h-8 w-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            {collapsed.payment ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronUp className="w-4 h-4" />
            )}
          </button>
        </div>

        {!collapsed.payment ? (
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="paymentDetails" className={labelCls}>
                  Bank / UPI / IBAN Payment Details
                </label>
                <textarea
                  id="paymentDetails"
                  rows={3}
                  className={textareaCls}
                  placeholder={
                    isIndia
                      ? 'Bank Name, A/C No., IFSC Code, UPI ID'
                      : 'Bank Name, IBAN / Routing No., SWIFT / BIC'
                  }
                  value={invoice.paymentDetails}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, paymentDetails: e.target.value }))
                  }
                />
              </div>

              <div>
                <label htmlFor="notes" className={labelCls}>
                  Notes to Customer
                </label>
                <textarea
                  id="notes"
                  rows={3}
                  className={textareaCls}
                  placeholder="Thank you for your business."
                  value={invoice.notes}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, notes: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-2">
                <label htmlFor="terms" className={labelCls}>
                  Terms &amp; Conditions
                </label>
                <textarea
                  id="terms"
                  rows={2}
                  className={textareaCls}
                  value={invoice.terms}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, terms: e.target.value }))
                  }
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-slate-400 mr-1">
                    Quick Fill:
                  </span>
                  {TERMS_PRESETS.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({ ...prev, terms: preset.text }))
                      }
                      className="px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 text-[11px] font-medium text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="signatoryLabel" className={labelCls}>
                  Signatory Label
                </label>
                <input
                  id="signatoryLabel"
                  type="text"
                  className={inputCls}
                  value={invoice.signatoryLabel}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, signatoryLabel: e.target.value }))
                  }
                />
              </div>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
