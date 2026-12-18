# Phase 3: System Architecture & Tech Stack

**Project:** Online Invoice Generator  
**Stage:** MVP (Stateless / Client-Side, SEO & AEO Optimized)  
**Last Updated:** 2026-12-18

---

## 1. Architecture Strategy

- **100% Client-Side Execution (Zero Server Custody):** All invoice inputs, calculations, logo handling, and PDF generation stay strictly in the user's browser (`localStorage` draft + explicit **Clear All** reset). No backend database or server-side PII storage in MVP.
- **Modular Boundaries (Subscription-Ready):**
  - `src/domain/`: Pure TypeScript tax engine (India GST CGST/SGST vs. IGST + International VAT/Sales Tax), GSTIN validator, currency formatting, and Indian/International number-to-words converters.
  - `src/storage/`: `StorageAdapter` interface implemented with `localStorage` for MVP, swappable with a cloud API adapter when accounts/subscriptions are added later.
  - `src/pdf/`: Lazy-loaded client-side A4 vector PDF renderer (`@react-pdf/renderer`) so initial page load and Core Web Vitals stay fast.
  - `src/ui/`: Responsive split-pane invoice editor, live A4 preview, compliance/privacy modals, and crawlable SEO/AEO FAQ & guide section.

---

## 2. Tech Stack

- **Core:** Vite + React + TypeScript
- **Styling:** Tailwind CSS (v4 or v3 with `@tailwindcss/vite` / PostCSS)
- **Validation:** Zod (strict runtime validation for GSTIN, numeric limits, and safe `localStorage` draft hydration)
- **PDF Generation:** `@react-pdf/renderer` (lazy-loaded vector, text-selectable A4 PDFs with multi-page support)
- **Testing:** Vitest (unit tests for `src/domain/` tax math, rounding, GSTIN validation, and number-to-words)
- **Security / IT Compliance:** Static HTTPS hosting + Content Security Policy (CSP) meta/headers, zero third-party input tracking

---

## 3. SEO & AEO (Answer Engine Optimization) Strategy

Because standard client-only SPAs serve an empty `<div id="root">` before JavaScript runs, this Vite app uses static pre-rendering + structured metadata so search engines and AI answer engines (ChatGPT, Perplexity, Google AI Overviews) can index all content cleanly:

1. **Pre-rendered Static HTML:** Build-time SSR/pre-rendering (`react-dom/server`) injects full semantic HTML into `dist/index.html` while keeping React hydration seamless.
2. **Structured Data (JSON-LD):**
   - `WebApplication` / `SoftwareApplication` schema (free, no sign-up, India GST & International support).
   - `FAQPage` schema answering common user and AI-search queries (GST rules, CGST/SGST vs. IGST, privacy/no-storage guarantee).
   - `HowTo` schema for generating a compliant PDF invoice.
3. **AEO Discoverability:**
   - `public/llms.txt` providing a concise, machine-readable overview of capabilities, compliance rules, and privacy guarantees.
   - `public/robots.txt` and `public/sitemap.xml`.
   - Open Graph, Twitter Card, and canonical metadata tags.
4. **Core Web Vitals:** Lazy-load `@react-pdf/renderer` on demand (only when preview/export PDF is triggered) to keep First Contentful Paint (FCP) and Largest Contentful Paint (LCP) fast.
