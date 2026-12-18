import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  Columns2,
  Copy,
  CreditCard,
  Download,
  Eraser,
  Eye,
  FileDown,
  FilePlus2,
  FileText,
  FileUp,
  Globe2,
  Layers,
  Loader2,
  Menu,
  Moon,
  Package,
  Palette,
  PenLine,
  Printer,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import { InvoiceForm } from './components/InvoiceForm';
import { InvoicePreview } from './components/InvoicePreview';
import { LegalModal, type LegalTab } from './components/LegalModal';
import { SeoAeoSection } from './components/SeoAeoSection';
import {
  INVOICE_ACCENT_THEMES,
  addDaysIso,
  createDefaultInvoice,
  createEmptyLineItem,
  getTodayIso,
} from './domain/constants';
import { formatDateDisplay, formatMoney, incrementInvoiceNumber } from './domain/formatters';
import { calculateInvoiceTotals } from './domain/taxEngine';
import type { InvoiceAccentColor, InvoiceData } from './domain/types';
import {
  InvoiceDataSchema,
  validateGSTIN,
  validateInvoiceNumberGST,
} from './domain/validators';
import { downloadInvoicePdf } from './pdf/exportPdf';
import { draftStorage } from './storage/storageAdapter';

type WorkspaceLayout = 'split' | 'editor' | 'preview';
type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'invoice_generator_theme_v1';

const btnPrimaryCls =
  'h-9 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 hover:from-indigo-500 hover:via-violet-500 hover:to-purple-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-200 disabled:opacity-60 cursor-pointer active:scale-[0.99]';
const btnSecondaryCls =
  'h-9 px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 hover:border-slate-300 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 shadow-xs transition-all duration-200 cursor-pointer active:scale-[0.99]';

function buildSampleInvoice(mode: InvoiceData['mode']): InvoiceData {
  const today = getTodayIso();
  const base = createDefaultInvoice(
    mode === 'india_gst' ? 'INV-2026-042' : 'INV-2026-108',
    today
  );

  if (mode === 'india_gst') {
    return {
      ...base,
      mode: 'india_gst',
      indiaDocType: 'tax_invoice',
      currency: 'INR',
      dateFormat: 'DD/MM/YYYY',
      accentColor: 'indigo',
      seller: {
        name: 'Katha Digital Studio Pvt. Ltd.',
        address: '402, Lotus Corporate Park, Goregaon East',
        city: 'Mumbai',
        stateCode: '27',
        stateName: 'Maharashtra',
        postalCode: '400063',
        country: 'India',
        taxId: '27AABCK4021M1Z5',
        taxIdLabel: 'GSTIN',
        email: 'billing@kathastudio.in',
        phone: '+91 98201 44510',
      },
      buyer: {
        name: 'Aravind Retail Ventures LLP',
        address: '18, 100 Feet Road, Indiranagar',
        city: 'Bengaluru',
        stateCode: '29',
        stateName: 'Karnataka',
        postalCode: '560038',
        country: 'India',
        taxId: '29AAFFA9123B1Z2',
        taxIdLabel: 'GSTIN',
        email: 'accounts@aravindretail.in',
        phone: '+91 99002 11890',
      },
      items: [
        {
          id: 'sample-1',
          description: 'UI/UX Design & Responsive Frontend Architecture',
          code: '998314',
          quantity: 1,
          unit: 'service',
          rate: 45000,
          discountType: 'percent',
          discountValue: 10,
          taxRate: 18,
        },
        {
          id: 'sample-2',
          description: 'Cloud Hosting & Performance Audit Retainer',
          code: '998315',
          quantity: 2,
          unit: 'months',
          rate: 12000,
          discountType: 'flat',
          discountValue: 0,
          taxRate: 18,
        },
      ],
      paymentDetails:
        'Bank: HDFC Bank (Goregaon E)\nA/C No: 50200048192011 | IFSC: HDFC0000321\nUPI: kathastudio@hdfcbank',
      notes: 'Please quote the invoice number on NEFT/UPI transfers.',
      terms: 'Payment due within 15 days. Late payments may attract 1.5% monthly interest.',
    };
  }

  return {
    ...base,
    mode: 'international',
    currency: 'USD',
    dateFormat: 'MM/DD/YYYY',
    intlTaxLabel: 'VAT',
    accentColor: 'blue',
    seller: {
      name: 'Northstar Creative LLC',
      address: '548 Market Street, Suite 41200',
      city: 'San Francisco',
      stateCode: '',
      stateName: 'CA',
      postalCode: '94104',
      country: 'United States',
      taxId: 'US-94-3829104',
      taxIdLabel: 'EIN',
      email: 'finance@northstarcreative.io',
      phone: '+1 (415) 555-0194',
    },
    buyer: {
      name: 'Brightfield Commerce Ltd.',
      address: '22 Bishopsgate, Level 14',
      city: 'London',
      stateCode: '',
      stateName: 'Greater London',
      postalCode: 'EC2N 4BQ',
      country: 'United Kingdom',
      taxId: 'GB391820411',
      taxIdLabel: 'VAT ID',
      email: 'ap@brightfield.co.uk',
      phone: '+44 20 7946 0821',
    },
    items: [
      {
        id: 'sample-intl-1',
        description: 'Product Design System & Component Library',
        code: 'UX-SYS-01',
        quantity: 40,
        unit: 'hrs',
        rate: 125,
        discountType: 'percent',
        discountValue: 5,
        taxRate: 20,
      },
      {
        id: 'sample-intl-2',
        description: 'Design Handoff & Accessibility QA Audit',
        code: 'QA-A11Y',
        quantity: 1,
        unit: 'service',
        rate: 950,
        discountType: 'flat',
        discountValue: 0,
        taxRate: 20,
      },
    ],
    paymentDetails:
      'ACH / Wire: Mercury Bank\nRouting: 021000021 | Account: 9810293841\nSWIFT: CHASUS33',
    notes: 'Reach out anytime with billing questions.',
    terms: 'Net 15 days from issue date. Wire fees borne by sender.',
  };
}

export function App() {
  const [invoice, setInvoice] = useState<InvoiceData>(() =>
    createDefaultInvoice('INV-2026-001', '')
  );
  const [hydrated, setHydrated] = useState(false);
  const [layout, setLayout] = useState<WorkspaceLayout>('split');
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('section-settings');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [previewZoom, setPreviewZoom] = useState<'fit' | 'compact'>('fit');
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const [legalTab, setLegalTab] = useState<LegalTab>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const statusTimerRef = useRef<number | null>(null);
  const jsonInputRef = useRef<HTMLInputElement | null>(null);

  const notify = (message: string) => {
    setStatusMessage(message);
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setStatusMessage('');
    }, 3200);
  };

  // Hydrate browser-only draft and theme on client mount so SSR/prerender stays deterministic
  useEffect(() => {
    const saved = draftStorage.loadDraft();
    if (saved) {
      setInvoice(saved);
    } else {
      const today = getTodayIso();
      setInvoice(createDefaultInvoice(`INV-${today.slice(0, 4)}-001`, today));
    }

    try {
      const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'dark' || savedTheme === 'light') {
        setTheme(savedTheme);
      }
    } catch {
      // Ignore storage read errors
    }

    setHydrated(true);
    return () => {
      if (statusTimerRef.current !== null) {
        window.clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  // Sync dark mode class on <html>
  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme, hydrated]);

  // Auto-save to browser localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    draftStorage.saveDraft(invoice);
  }, [invoice, hydrated]);

  // Scroll-spy to highlight visible form section in sidebar
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const ids = [
      'section-settings',
      'section-seller',
      'section-buyer',
      'section-items',
      'section-payment',
    ];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: '-18% 0px -55% 0px', threshold: [0.15, 0.4] }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [layout, mobileTab]);

  // Escape closes modals/drawer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setConfirmClearOpen(false);
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const totals = useMemo(() => calculateInvoiceTotals(invoice), [invoice]);

  const handleDownloadPdf = async () => {
    setExportError('');
    setIsExporting(true);
    try {
      await downloadInvoicePdf(invoice, totals);
      notify('PDF exported locally to your device!');
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Unable to generate PDF in browser.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleNewInvoice = () => {
    const today = getTodayIso();
    setInvoice((prev) => ({
      ...prev,
      invoiceNumber: incrementInvoiceNumber(prev.invoiceNumber),
      issueDate: today,
      dueDate: addDaysIso(today, 15),
      items: [
        createEmptyLineItem(
          prev.mode === 'india_gst' &&
            prev.indiaDocType === 'tax_invoice' &&
            !prev.isExportLut
            ? 18
            : 0
        ),
      ],
    }));
    notify('Started fresh invoice number.');
  };

  const handleFillSample = () => {
    setInvoice((prev) => buildSampleInvoice(prev.mode));
    setExportError('');
    notify(
      invoice.mode === 'india_gst'
        ? 'Loaded India GST sample invoice.'
        : 'Loaded International sample invoice.'
    );
  };

  const handleCopySummary = async () => {
    const lines = [
      `Invoice: ${invoice.invoiceNumber || 'Draft'}`,
      invoice.seller.name ? `From: ${invoice.seller.name}` : '',
      invoice.buyer.name ? `To: ${invoice.buyer.name}` : '',
      `Amount Due: ${formatMoney(totals.grandTotal, invoice.currency)}`,
      invoice.dueDate
        ? `Due Date: ${formatDateDisplay(invoice.dueDate, invoice.dateFormat)}`
        : '',
      invoice.paymentDetails.trim()
        ? `\nPayment Details:\n${invoice.paymentDetails.trim()}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(lines);
      notify('Invoice summary copied to clipboard.');
    } catch {
      setExportError('Clipboard access was denied by the browser.');
    }
  };

  const handleExportJson = () => {
    try {
      const payload = JSON.stringify(invoice, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const safeName = (invoice.invoiceNumber || 'invoice-draft').replace(
        /[^a-zA-Z0-9_-]/g,
        '_'
      );
      a.href = url;
      a.download = `${safeName}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      notify('Draft JSON saved to device.');
    } catch {
      setExportError('Failed to export JSON draft.');
    }
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const result = InvoiceDataSchema.safeParse(parsed);
      if (!result.success) {
        setExportError('Invalid invoice JSON structure.');
        return;
      }
      const defaults = createDefaultInvoice();
      setInvoice({
        ...defaults,
        ...result.data,
        seller: { ...defaults.seller, ...result.data.seller },
        buyer: { ...defaults.buyer, ...result.data.buyer },
      });
      setExportError('');
      notify('Imported invoice JSON draft.');
    } catch {
      setExportError('Could not parse selected JSON file.');
    }
  };

  const confirmClearAll = () => {
    draftStorage.clearDraft();
    setInvoice(createDefaultInvoice());
    setExportError('');
    setConfirmClearOpen(false);
    notify('All fields & local storage cleared.');
  };

  const jumpToSection = (id: string) => {
    setActiveSection(id);
    setSidebarOpen(false);
    setMobileTab('edit');
    if (layout === 'preview') {
      setLayout('split');
    }
    requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const isIndia = invoice.mode === 'india_gst';
  const sellerGstinOk =
    !isIndia || validateGSTIN(invoice.seller.taxId, invoice.seller.stateCode).valid;
  const buyerGstinOk =
    !isIndia || validateGSTIN(invoice.buyer.taxId, invoice.buyer.stateCode).valid;
  const invNumOk = !isIndia || validateInvoiceNumberGST(invoice.invoiceNumber).valid;
  const hasValidationWarning = !sellerGstinOk || !buyerGstinOk || !invNumOk;

  const firstIssueSection = !invNumOk
    ? 'section-settings'
    : !sellerGstinOk
      ? 'section-seller'
      : 'section-buyer';

  const sectionItems = [
    {
      id: 'section-settings',
      label: 'Region & Settings',
      icon: SlidersHorizontal,
      iconTone:
        'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
      activeRing:
        'bg-indigo-50/90 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/80',
      complete: Boolean(invoice.invoiceNumber.trim()),
    },
    {
      id: 'section-seller',
      label: 'From (Business)',
      icon: Building2,
      iconTone: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400',
      activeRing:
        'bg-sky-50/90 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800/80',
      complete: Boolean(invoice.seller.name.trim()),
    },
    {
      id: 'section-buyer',
      label: 'Bill To (Client)',
      icon: UserCheck,
      iconTone: 'bg-teal-50 text-teal-600 dark:bg-teal-950/60 dark:text-teal-400',
      activeRing:
        'bg-teal-50/90 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800/80',
      complete: Boolean(invoice.buyer.name.trim()),
    },
    {
      id: 'section-items',
      label: `Line Items (${invoice.items.length})`,
      icon: Package,
      iconTone:
        'bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400',
      activeRing:
        'bg-violet-50/90 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800/80',
      complete: invoice.items.some((i) => i.description.trim() && i.rate > 0),
    },
    {
      id: 'section-payment',
      label: 'Payment & Terms',
      icon: CreditCard,
      iconTone: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
      activeRing:
        'bg-amber-50/90 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/80',
      complete: Boolean(invoice.paymentDetails.trim() || invoice.terms.trim()),
    },
  ];

  const completedSections = sectionItems.filter((s) => s.complete).length;
  const progressPercent = Math.round((completedSections / sectionItems.length) * 100);

  const taxModeLabel =
    totals.taxBreakupMode === 'cgst_sgst'
      ? 'CGST + SGST (Intra-State)'
      : totals.taxBreakupMode === 'igst'
        ? 'IGST (Inter-State)'
        : isIndia && invoice.isExportLut
          ? 'Export LUT (0%)'
          : isIndia && invoice.indiaDocType === 'bill_of_supply'
            ? 'Bill of Supply (0%)'
            : totals.taxBreakupMode === 'none'
              ? 'No Tax'
              : `${invoice.intlTaxLabel} (International)`;

  const activeAccent: InvoiceAccentColor = invoice.accentColor ?? 'indigo';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md text-slate-900 dark:text-slate-50">
      {/* Brand Header */}
      <div className="h-14 px-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/25">
            <FileText className="w-4 h-4" strokeWidth={2} />
          </div>
          <div className="leading-tight">
            <span className="text-sm font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
              InvoiceFlow
            </span>
            <div className="text-[10px] font-medium text-slate-400 dark:text-slate-500">
              Instant PDF Studio
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Workspace View Switcher (Desktop) */}
      <div className="p-4 border-b border-slate-200/80 dark:border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Workspace View
          </span>
          <Layers className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.75} />
        </div>
        <div
          className="grid grid-cols-3 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 gap-1"
          role="group"
          aria-label="Workspace layout"
        >
          {[
            { id: 'split' as const, label: 'Split', icon: Columns2 },
            { id: 'editor' as const, label: 'Edit', icon: PenLine },
            { id: 'preview' as const, label: 'Preview', icon: Eye },
          ].map((v) => {
            const Icon = v.icon;
            const active = layout === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setLayout(v.id);
                  if (v.id === 'editor') setMobileTab('edit');
                  if (v.id === 'preview') setMobileTab('preview');
                  setSidebarOpen(false);
                }}
                className={`h-8 px-2 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1 transition-all duration-200 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{v.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section Navigation + Progress */}
      <nav
        aria-label="Invoice sections"
        className="flex-1 overflow-y-auto p-4 space-y-5"
      >
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Invoice Sections
            </span>
            <span className="text-[11px] font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
              {completedSections}/{sectionItems.length}
            </span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="space-y-1.5 pt-1">
            {sectionItems.map((sec) => {
              const Icon = sec.icon;
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => jumpToSection(sec.id)}
                  className={`w-full px-2.5 py-2 rounded-xl border flex items-center justify-between text-left text-xs transition-all duration-200 cursor-pointer ${
                    isActive
                      ? `${sec.activeRing} font-semibold shadow-xs`
                      : 'border-transparent hover:bg-slate-100/80 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${sec.iconTone}`}
                    >
                      <Icon className="w-3.5 h-3.5" strokeWidth={2} />
                    </span>
                    <span className="truncate">{sec.label}</span>
                  </span>
                  {sec.complete ? (
                    <CheckCircle2
                      className="w-4 h-4 text-emerald-500 shrink-0"
                      strokeWidth={2}
                    />
                  ) : (
                    <span
                      className="w-2 h-2 rounded-full bg-slate-200 dark:bg-slate-700 shrink-0 mr-1"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Templates & Quick Actions */}
        <div className="space-y-2.5 pt-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Templates &amp; Backup
          </div>
          <div className="space-y-2">
            <button
              type="button"
              onClick={handleFillSample}
              className="w-full h-9 px-3 rounded-xl bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-950/60 dark:to-violet-950/60 border border-indigo-200/80 dark:border-indigo-800/70 hover:border-indigo-300 dark:hover:border-indigo-700 text-indigo-700 dark:text-indigo-300 text-xs font-semibold inline-flex items-center gap-2 transition-all duration-200 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-indigo-500" strokeWidth={2} />
              <span>Load {isIndia ? 'GST' : 'Intl'} Sample</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                title="Download invoice draft as JSON"
                className={`${btnSecondaryCls} justify-center`}
              >
                <FileDown className="w-3.5 h-3.5 text-sky-500" strokeWidth={2} />
                <span>JSON Out</span>
              </button>
              <button
                type="button"
                onClick={() => jsonInputRef.current?.click()}
                title="Restore invoice draft from JSON"
                className={`${btnSecondaryCls} justify-center`}
              >
                <FileUp className="w-3.5 h-3.5 text-teal-500" strokeWidth={2} />
                <span>JSON In</span>
              </button>
              <input
                ref={jsonInputRef}
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={handleImportJson}
              />
            </div>
          </div>
        </div>
      </nav>

      {/* Sidebar Footer */}
      <div className="border-t border-slate-200/80 dark:border-slate-800 p-4 space-y-3 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/60 text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
            <span>Browser-Only</span>
          </div>
          <button
            type="button"
            onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            title={theme === 'light' ? 'Dark Mode' : 'Light Mode'}
            className="h-8 w-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4" strokeWidth={1.75} />
            ) : (
              <Sun className="w-4 h-4" strokeWidth={1.75} />
            )}
          </button>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
          <button
            type="button"
            onClick={() => {
              setLegalTab('privacy');
              setSidebarOpen(false);
            }}
            className="hover:text-indigo-600 dark:hover:text-indigo-400 underline underline-offset-2 cursor-pointer"
          >
            Privacy
          </button>
          <span className="text-slate-300 dark:text-slate-700">•</span>
          <button
            type="button"
            onClick={() => {
              setLegalTab('terms');
              setSidebarOpen(false);
            }}
            className="hover:text-indigo-600 dark:hover:text-indigo-400 underline underline-offset-2 cursor-pointer"
          >
            Terms &amp; Tax
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 workspace-mesh text-slate-900 dark:text-slate-50">
      {/* Skip link */}
      <a
        href="#main-workspace"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-xl focus:bg-indigo-600 focus:px-3 focus:py-1.5 focus:text-xs focus:font-medium focus:text-white"
      >
        Skip to workspace
      </a>

      {/* Fixed Desktop Sidebar */}
      <aside
        aria-label="Primary sidebar"
        className="no-print hidden lg:block lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 border-r border-slate-200/80 dark:border-slate-800 z-30 shadow-xs"
      >
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {sidebarOpen ? (
        <div
          className="no-print fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[82vw] h-full border-r border-slate-200 dark:border-slate-800 z-10 shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      ) : null}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64 pb-20 lg:pb-0">
        {/* Glassmorphic Sticky Top Header */}
        <header className="no-print sticky top-0 z-20 h-14 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden h-9 w-9 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
            >
              <Menu className="w-4 h-4" strokeWidth={1.75} />
            </button>

            <div className="min-w-0 flex items-center gap-2.5 flex-wrap">
              <h1 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-slate-50 truncate">
                Invoice Generator
              </h1>
              <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 font-mono tabular-nums text-[11px] font-medium text-slate-700 dark:text-slate-300">
                {invoice.invoiceNumber || 'UNNUMBERED'}
              </span>
              <span
                className={`hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  isIndia
                    ? 'bg-orange-50 text-orange-700 border border-orange-200/80 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800/60'
                    : 'bg-sky-50 text-sky-700 border border-sky-200/80 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60'
                }`}
              >
                {!isIndia ? <Globe2 className="w-3 h-3" strokeWidth={2} /> : null}
                <span>{isIndia ? 'India GST' : 'International'}</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleNewInvoice}
              title="Increment invoice # and clear items while keeping business details"
              className={`hidden sm:inline-flex ${btnSecondaryCls}`}
            >
              <FilePlus2 className="w-4 h-4 text-indigo-500" strokeWidth={1.75} />
              <span>New Invoice</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              title="Clear all fields and erase browser storage"
              className="h-9 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/80 hover:border-rose-300 dark:hover:border-rose-800 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-medium inline-flex items-center gap-1.5 shadow-xs transition-all duration-200 cursor-pointer"
            >
              <Eraser className="w-4 h-4" strokeWidth={1.75} />
              <span className="hidden sm:inline">Clear All</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className={`hidden md:inline-flex ${btnSecondaryCls}`}
            >
              <Printer className="w-4 h-4 text-slate-500" strokeWidth={1.75} />
              <span>Print</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isExporting}
              className={btnPrimaryCls}
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
              ) : (
                <Download className="w-4 h-4" strokeWidth={2} />
              )}
              <span>{isExporting ? 'Generating…' : 'Download PDF'}</span>
            </button>
          </div>
        </header>

        {/* Mobile Edit / Preview Segmented Strip */}
        <div className="no-print lg:hidden sticky top-14 z-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 py-2">
          <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 gap-1">
            <button
              type="button"
              onClick={() => setMobileTab('edit')}
              className={`h-9 px-3 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mobileTab === 'edit'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Edit Details</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('preview')}
              className={`h-9 px-3 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                mobileTab === 'preview'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>A4 Preview</span>
              <span className="font-mono tabular-nums text-[11px] opacity-80">
                ({formatMoney(totals.grandTotal, invoice.currency)})
              </span>
            </button>
          </div>
        </div>

        {/* Main Fluid Canvas */}
        <main id="main-workspace" className="flex-1 p-4 sm:p-6 space-y-6">
          {/* Error Banner */}
          {exportError ? (
            <div
              role="alert"
              className="no-print border border-rose-200 dark:border-rose-800/80 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 flex items-center justify-between gap-4 rounded-2xl shadow-xs"
            >
              <div className="flex items-center gap-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
                <span>{exportError}</span>
              </div>
              <button
                type="button"
                onClick={() => setExportError('')}
                aria-label="Dismiss error"
                className="text-rose-500 hover:text-rose-700 dark:hover:text-rose-200 cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          ) : null}

          {/* Colorful KPI Summary Cards */}
          <section
            aria-label="Invoice summary metrics"
            className="no-print grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
          >
            {/* Card 1: Grand Total */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 p-4 text-white shadow-md shadow-indigo-500/20 text-left">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-100">
                  Grand Total ({invoice.currency})
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold">
                  {invoice.roundOff ? 'Rounded' : 'Exact'}
                </span>
              </div>
              <div className="text-2xl font-bold tracking-tight font-mono tabular-nums">
                {formatMoney(totals.grandTotal, invoice.currency)}
              </div>
              <div className="text-xs text-indigo-100/90 font-mono tabular-nums mt-1">
                Taxable: {formatMoney(totals.taxableTotal, invoice.currency)}
              </div>
            </div>

            {/* Card 2: Total Tax */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 border-t-4 border-t-sky-500 p-4 shadow-xs text-left">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Total Tax
                </span>
                <span className="w-2 h-2 rounded-full bg-sky-500" aria-hidden="true" />
              </div>
              <div className="text-2xl font-bold tracking-tight font-mono tabular-nums text-slate-900 dark:text-slate-50">
                {formatMoney(totals.taxTotal, invoice.currency)}
              </div>
              <div className="mt-1.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/50 text-[11px] font-medium text-sky-700 dark:text-sky-300 max-w-full">
                <span className="truncate">{taxModeLabel}</span>
              </div>
            </div>

            {/* Card 3: Items & Discounts */}
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 border-t-4 border-t-violet-500 p-4 shadow-xs text-left">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Line Items
                </span>
                <span className="w-2 h-2 rounded-full bg-violet-500" aria-hidden="true" />
              </div>
              <div className="text-2xl font-bold tracking-tight font-mono tabular-nums text-slate-900 dark:text-slate-50">
                {invoice.items.length}
                <span className="text-xs font-sans font-medium text-slate-400 ml-1.5">
                  {invoice.items.length === 1 ? 'item' : 'items'}
                </span>
              </div>
              <div className="mt-1.5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                Saved:{' '}
                <span className="text-amber-600 dark:text-amber-400 font-semibold">
                  -{formatMoney(totals.discountTotal, invoice.currency)}
                </span>
              </div>
            </div>

            {/* Card 4: Due Date & Compliance Readiness */}
            <div
              className={`rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 border-t-4 p-4 shadow-xs text-left ${
                hasValidationWarning ? 'border-t-amber-500' : 'border-t-emerald-500'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Due Date &amp; Status
                </span>
                <span
                  className={`w-2 h-2 rounded-full ${
                    hasValidationWarning ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                  aria-hidden="true"
                />
              </div>
              <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                {invoice.dueDate
                  ? formatDateDisplay(invoice.dueDate, invoice.dateFormat)
                  : '—'}
              </div>
              <div className="mt-2">
                {hasValidationWarning ? (
                  <button
                    type="button"
                    onClick={() => jumpToSection(firstIssueSection)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/70 text-[11px] font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition-colors cursor-pointer"
                  >
                    <AlertTriangle className="w-3 h-3 shrink-0" strokeWidth={2} />
                    <span>Fix GSTIN / Invoice #</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/70 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-3 h-3 shrink-0" strokeWidth={2} />
                    <span>Ready for Export</span>
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Split / Editor / Preview Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Editor Column */}
            <div
              className={`no-print ${mobileTab === 'edit' ? 'block' : 'hidden'} ${
                layout === 'editor'
                  ? 'lg:block lg:col-span-12'
                  : layout === 'preview'
                    ? 'lg:hidden'
                    : 'lg:block lg:col-span-7'
              }`}
            >
              <InvoiceForm
                invoice={invoice}
                totals={totals}
                onChange={setInvoice}
                onFocusSection={setActiveSection}
              />
            </div>

            {/* Live A4 Preview Column */}
            <div
              className={`print:block! ${mobileTab === 'preview' ? 'block' : 'hidden'} ${
                layout === 'preview'
                  ? 'lg:block lg:col-span-12 max-w-4xl mx-auto w-full'
                  : layout === 'editor'
                    ? 'lg:hidden'
                    : 'lg:block lg:col-span-5 lg:sticky lg:top-20'
              }`}
            >
              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
                <div className="no-print px-4 py-2.5 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-slate-50/80 dark:bg-slate-900/90">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Live A4 Preview
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      WYSIWYG
                    </span>
                  </div>

                  {/* Invoice Theme Swatches + Quick Tools */}
                  <div className="flex items-center gap-2.5">
                    <div
                      className="flex items-center gap-1 bg-white dark:bg-slate-800 px-2 py-1 rounded-full border border-slate-200 dark:border-slate-700"
                      role="group"
                      aria-label="Invoice color theme"
                    >
                      <Palette className="w-3 h-3 text-slate-400 mr-0.5" strokeWidth={2} />
                      {Object.values(INVOICE_ACCENT_THEMES).map((themeOpt) => {
                        const selected = activeAccent === themeOpt.id;
                        return (
                          <button
                            key={themeOpt.id}
                            type="button"
                            onClick={() =>
                              setInvoice((prev) => ({
                                ...prev,
                                accentColor: themeOpt.id,
                              }))
                            }
                            title={`${themeOpt.label} theme`}
                            aria-label={`Set invoice theme to ${themeOpt.label}`}
                            aria-pressed={selected}
                            className={`w-3.5 h-3.5 rounded-full transition-transform cursor-pointer ${themeOpt.swatchCls} ${
                              selected
                                ? 'ring-2 ring-offset-1 ring-slate-900 dark:ring-white scale-110'
                                : 'opacity-70 hover:opacity-100'
                            }`}
                          />
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={handleCopySummary}
                      title="Copy invoice summary to clipboard"
                      className="h-7 px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 inline-flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Copy className="w-3 h-3" strokeWidth={2} />
                      <span className="hidden sm:inline">Copy</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setPreviewZoom((z) => (z === 'fit' ? 'compact' : 'fit'))
                      }
                      className="h-7 px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                    >
                      {previewZoom === 'fit' ? 'Compact' : 'Standard'}
                    </button>
                  </div>
                </div>

                <div className="p-4 sm:p-6 bg-gradient-to-br from-slate-100 to-slate-200/70 dark:from-slate-950 dark:to-slate-900 overflow-x-auto">
                  <div className={previewZoom === 'compact' ? 'text-[11px]' : ''}>
                    <InvoicePreview invoice={invoice} totals={totals} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SEO & AEO Guide + FAQ */}
          <SeoAeoSection />
        </main>

        {/* Footer */}
        <footer className="no-print border-t border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <span>
                InvoiceFlow — 100% client-side India GST &amp; International PDF invoice generator.
              </span>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setLegalTab('privacy')}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 underline underline-offset-2 cursor-pointer"
              >
                Privacy Policy (IT Act / DPDP / GDPR)
              </button>
              <button
                type="button"
                onClick={() => setLegalTab('terms')}
                className="hover:text-indigo-600 dark:hover:text-indigo-400 underline underline-offset-2 cursor-pointer"
              >
                Terms &amp; Tax Disclaimer
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-4 py-2.5 flex items-center justify-between gap-3 shadow-lg">
        <div className="text-left min-w-0">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Grand Total
          </div>
          <div className="text-sm font-bold font-mono tabular-nums text-indigo-600 dark:text-indigo-400 truncate">
            {formatMoney(totals.grandTotal, invoice.currency)}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMobileTab((t) => (t === 'edit' ? 'preview' : 'edit'))}
            className={btnSecondaryCls}
          >
            {mobileTab === 'edit' ? (
              <>
                <Eye className="w-4 h-4 text-indigo-500" strokeWidth={1.75} />
                <span>Preview</span>
              </>
            ) : (
              <>
                <PenLine className="w-4 h-4 text-indigo-500" strokeWidth={1.75} />
                <span>Edit</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isExporting}
            className={btnPrimaryCls}
          >
            {isExporting ? (
              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2} />
            ) : (
              <Download className="w-4 h-4" strokeWidth={2} />
            )}
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* Floating Toast Notification (Visible on All Viewports) */}
      {statusMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="no-print animate-toast-in fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-900 dark:bg-indigo-600 text-white text-xs font-medium shadow-lg shadow-slate-900/20"
        >
          <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
            <Check className="w-3 h-3" strokeWidth={2.5} />
          </span>
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage('')}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white ml-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>
      ) : null}

      {/* Clear All Confirmation Modal */}
      {confirmClearOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="clear-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmClearOpen(false);
          }}
        >
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-rose-50/50 dark:bg-rose-950/20">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                  <Eraser className="w-4 h-4" strokeWidth={2} />
                </div>
                <h2
                  id="clear-modal-title"
                  className="text-sm font-semibold text-slate-900 dark:text-slate-50"
                >
                  Clear All Invoice Data
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                aria-label="Close dialog"
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
            <div className="p-5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              This will reset all form fields and permanently erase your saved draft from
              browser <code className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">localStorage</code>.
            </div>
            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2 bg-slate-50 dark:bg-slate-900/80">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className={btnSecondaryCls}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmClearAll}
                className="h-9 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm shadow-rose-500/20 transition-all duration-200 cursor-pointer"
              >
                Clear Everything
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <LegalModal
        activeTab={legalTab}
        onTabChange={setLegalTab}
        onClose={() => setLegalTab(null)}
      />
    </div>
  );
}
export default App;
