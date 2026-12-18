import { useEffect } from 'react';
import { FileWarning, ShieldCheck, X } from 'lucide-react';

export type LegalTab = 'privacy' | 'terms' | null;

interface LegalModalProps {
  activeTab: LegalTab;
  onTabChange: (tab: LegalTab) => void;
  onClose: () => void;
}

export function LegalModal({ activeTab, onTabChange, onClose }: LegalModalProps) {
  useEffect(() => {
    if (!activeTab) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, onClose]);

  if (!activeTab) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900">
          <div className="flex items-center gap-2.5">
            {activeTab === 'privacy' ? (
              <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" strokeWidth={2} />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/70 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <FileWarning className="w-4 h-4" strokeWidth={2} />
              </div>
            )}
            <h2
              id="legal-modal-title"
              className="text-sm font-semibold text-slate-900 dark:text-slate-50"
            >
              {activeTab === 'privacy'
                ? 'Privacy Policy & IT Compliance'
                : 'Terms of Use & Tax Disclaimer'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {/* Pill Tab Switcher */}
        <div className="px-5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/40 flex gap-2">
          <button
            type="button"
            onClick={() => onTabChange('privacy')}
            className={`h-8 px-3.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
              activeTab === 'privacy'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Privacy Policy (IT Act / DPDP / GDPR)
          </button>
          <button
            type="button"
            onClick={() => onTabChange('terms')}
            className={`h-8 px-3.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
              activeTab === 'terms'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Terms &amp; Tax Disclaimer
          </button>
        </div>

        <div className="p-6 overflow-y-auto text-sm text-slate-600 dark:text-slate-300 space-y-4 leading-relaxed text-left">
          {activeTab === 'privacy' ? (
            <>
              <p>
                <strong className="text-slate-900 dark:text-slate-50">
                  Zero Server Storage Guarantee:
                </strong>{' '}
                This Invoice Generator runs 100% client-side inside your web browser. None of
                the business details, customer information, GSTIN/Tax IDs, logos, or invoice
                amounts you enter are transmitted to, logged by, or stored on any remote server.
              </p>
              <p>
                <strong className="text-slate-900 dark:text-slate-50">
                  Local Browser Drafts (localStorage):
                </strong>{' '}
                To prevent accidental loss on page refresh, your current draft is saved
                exclusively in your own browser&apos;s{' '}
                <code className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-900 dark:text-slate-100">
                  localStorage
                </code>
                . You remain in complete control of this data and can erase it immediately at
                any time by clicking the <strong>Clear All</strong> button in the top bar.
              </p>
              <p>
                <strong className="text-slate-900 dark:text-slate-50">
                  India IT Act 2000, DPDP Act 2023 &amp; GDPR Alignment:
                </strong>{' '}
                Because we do not collect, process, or retain personal or financial invoice data
                on a backend server, we act purely as a client-side software utility with no
                server-side data custody.
              </p>
              <p>
                <strong className="text-slate-900 dark:text-slate-50">PDF Generation:</strong>{' '}
                PDF files are rendered locally in your browser memory and saved directly to your
                device.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong className="text-slate-900 dark:text-slate-50">As-Is Utility:</strong>{' '}
                This free online invoice generator is provided on an &ldquo;as-is&rdquo; basis
                to help freelancers and businesses format and export invoices cleanly.
              </p>
              <p>
                <strong className="text-slate-900 dark:text-slate-50">
                  Tax &amp; Legal Responsibility:
                </strong>{' '}
                While this tool implements standard Indian GST rules (CGST/SGST vs. IGST based
                on Place of Supply, GSTIN format checks, HSN/SAC fields) and international
                VAT/Sales Tax formatting, tax laws vary by jurisdiction, turnover threshold, and
                transaction type (such as mandatory e-Invoicing IRN/QR codes for eligible Indian
                taxpayers). You are solely responsible for verifying the accuracy and legal
                compliance of your issued invoices with a qualified Chartered Accountant or
                tax advisor.
              </p>
              <p>
                <strong className="text-slate-900 dark:text-slate-50">No Data Recovery:</strong>{' '}
                Because no data is stored on our servers, clearing your browser storage or
                clicking <strong>Clear All</strong> permanently removes your local draft. Always
                download and back up your PDFs.
              </p>
            </>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-semibold inline-flex items-center shadow-sm shadow-indigo-500/20 transition-all duration-150 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
