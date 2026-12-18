import { useState } from 'react';
import { Globe2, Landmark, Minus, Plus, ShieldCheck } from 'lucide-react';

export function SeoAeoSection() {
  const [openFaq, setOpenFaq] = useState<Record<number, boolean>>({
    0: true,
    1: true,
    2: true,
    3: true,
  });

  const toggleFaq = (idx: number) => {
    setOpenFaq((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const steps = [
    {
      num: '01',
      title: 'Pick Mode & Currency',
      desc: 'Select India (GST) for INR or International for global currencies and VAT.',
      badgeCls: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300',
    },
    {
      num: '02',
      title: 'Add Business & Client',
      desc: 'Enter GSTIN or Tax IDs; Place of Supply auto-selects CGST/SGST vs IGST.',
      badgeCls: 'bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300',
    },
    {
      num: '03',
      title: 'Itemize & Discount',
      desc: 'Add HSN/SAC or SKU codes, quantities, discounts, and per-item tax rates.',
      badgeCls: 'bg-violet-100 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300',
    },
    {
      num: '04',
      title: 'Export A4 PDF',
      desc: 'Verify the live WYSIWYG preview and download a crisp PDF locally.',
      badgeCls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300',
    },
  ];

  const faqs = [
    {
      q: 'Does this online invoice generator save my business or customer data on a server?',
      a: (
        <>
          No. All invoice calculations, logo previews, and PDF generation run 100% locally
          inside your web browser. Drafts are saved only in your browser{' '}
          <code className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-900 dark:text-slate-100">
            localStorage
          </code>{' '}
          for convenience and can be erased immediately with the Clear All button.
        </>
      ),
    },
    {
      q: 'How does India GST calculation choose between CGST/SGST and IGST?',
      a: 'When the Seller State and Buyer Place of Supply are in the same Indian state or union territory, the tax rate is split equally into CGST and SGST. When they are in different states, IGST is applied automatically.',
    },
    {
      q: 'Can I use this tool for international clients outside India?',
      a: 'Yes. You can switch to International mode for USD, EUR, GBP, AUD, CAD, SGD, AED, and more with customizable VAT or Sales Tax labels, or enable Export / LUT zero-rated billing in India GST mode.',
    },
    {
      q: 'Is this invoice generator free without sign-up?',
      a: 'Yes. You can generate and download unlimited A4 PDF invoices without creating an account or signing in.',
    },
  ];

  return (
    <section
      aria-labelledby="guide-heading"
      className="no-print border-t border-slate-200/80 dark:border-slate-800 pt-8 space-y-6 text-left"
    >
      <div className="max-w-3xl space-y-2">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          Documentation &amp; Compliance Guide
        </span>
        <h2
          id="guide-heading"
          className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
        >
          ParchiMint — Free India GST &amp; International Invoice Generator Built for Privacy
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Create professional, tax-compliant A4 PDF invoices in seconds with zero account
          creation and zero server data retention. Designed for Indian freelancers, MSMEs,
          and global businesses that need accurate tax splits without sharing sensitive
          client data online.
        </p>
      </div>

      {/* 4-Step Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {steps.map((s) => (
          <div
            key={s.num}
            className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs space-y-2 text-left"
          >
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold tabular-nums ${s.badgeCls}`}
            >
              STEP {s.num}
            </span>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">{s.title}</h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{s.desc}</p>
          </div>
        ))}
      </div>

      {/* 3-Column Compliance Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs space-y-3 text-left">
          <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-950/70 text-orange-600 dark:text-orange-400 flex items-center justify-center">
            <Landmark className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            Indian GST Rules (CGST, SGST &amp; IGST)
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Automatically splits GST 50/50 into CGST and SGST when Seller State and Buyer
            Place of Supply match, and applies IGST when supplying across states. Includes
            15-digit GSTIN format checks, HSN/SAC columns, Tax Invoice vs. Bill of Supply,
            Export under LUT, and Indian Lakhs/Crores amount in words.
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs space-y-3 text-left">
          <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 flex items-center justify-center">
            <Globe2 className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            International VAT &amp; Multi-Currency
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Switch to International mode to bill global clients in USD, EUR, GBP, AUD, CAD,
            SGD, AED, JPY, or CHF. Customize Tax labels (VAT, Sales Tax, GST, or No Tax),
            Tax ID labels (VAT ID, EIN, ABN, TIN), and date formats (DD/MM/YYYY, MM/DD/YYYY,
            or ISO YYYY-MM-DD).
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs space-y-3 text-left">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            Zero-Storage Privacy (IT Act / DPDP / GDPR)
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Every calculation, logo resize, and PDF export runs 100% locally in your web
            browser. Nothing is uploaded to any server. Convenience drafts live solely in
            your browser&apos;s{' '}
            <code className="font-mono text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-900 dark:text-slate-100">
              localStorage
            </code>{' '}
            and can be wiped instantly using the <strong>Clear All</strong> button.
          </p>
        </article>
      </div>

      {/* Frequently Asked Questions (Matches JSON-LD FAQPage for AEO) */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/90">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            Frequently Asked Questions
          </h3>
        </div>
        <dl className="divide-y divide-slate-200/80 dark:divide-slate-800">
          {faqs.map((item, idx) => {
            const isOpen = Boolean(openFaq[idx]);
            return (
              <div key={item.q} className="text-left">
                <dt>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(idx)}
                    className="w-full px-5 py-3.5 flex items-center justify-between gap-4 text-left text-sm font-medium text-slate-900 dark:text-slate-50 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors duration-150 cursor-pointer"
                  >
                    <span>{item.q}</span>
                    {isOpen ? (
                      <Minus className="w-4 h-4 text-indigo-500 shrink-0" strokeWidth={2} />
                    ) : (
                      <Plus className="w-4 h-4 text-slate-400 shrink-0" strokeWidth={2} />
                    )}
                  </button>
                </dt>
                <dd
                  className={`px-5 pb-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed ${
                    isOpen ? 'block' : 'hidden'
                  }`}
                >
                  {item.a}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
