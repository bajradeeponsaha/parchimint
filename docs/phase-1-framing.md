# Phase 1: Project Planning — Product Framing

**Project:** Online Invoice Generator  
**Stage:** MVP (Stateless / Client-Side)  
**Last Updated:** 2026-12-18

---

## 1. Why Does This Exist? (Problem Statement & Objectives)

- **Problem:** Freelancers, consultants, and small/micro-businesses often lack dedicated billing software and rely on manual, error-prone templates (Word/Excel) to create invoices.
- **Solution:** A zero-friction, browser-based online Invoice Generator where any user can enter business and customer details, calculate taxes accurately, and immediately download a professional PDF invoice.
- **Compliance Goals (India & International):**
  1. **Tax & Invoicing Compliance:** Support Indian GST invoicing fields and calculations (GSTIN, HSN/SAC, Place of Supply, CGST+SGST vs. IGST) alongside international invoicing needs (multi-currency, VAT/Tax IDs, export/zero-rated notes).
  2. **IT & Data Privacy Compliance (India IT Act 2000 / DPDP Act 2023 & GDPR):** Zero server-side storage or transmission of user invoice data. All form state and PDF generation stay strictly in the user's browser so the operator assumes no server-side data-custody liability in the MVP.

---

## 2. Who Is It For? (Target Persona & Access Model)

- **Target Persona:** Sole proprietors, freelancers, and small business owners (in India and internationally) who need to generate and share compliant PDF invoices with customers without adopting full accounting software.
- **Access Model:**
  - **MVP:** Open, anonymous web access. No login, no registration, no paywall.
  - **Future Roadmap:** Subscription-based model once user accounts, cloud storage, and advanced billing features are introduced.

---

## 3. Scope Definition (MVP vs. Post-MVP)

### In Scope (MVP)
- **Stateless Invoice Builder:** Seller details, Buyer details, Invoice metadata (Number, Issue Date, Due Date), Line items (Description, HSN/SAC or SKU, Qty, Rate, Discount, Tax Rate), Notes/Terms, and Authorized Signatory/Footer.
- **Compliance Modes:**
  - *India GST Mode:* GSTIN validation/format support, Place of Supply logic (Intra-state CGST + SGST vs. Inter-state IGST), HSN/SAC field, amount in words (Indian numbering format), and Tax Invoice / Bill of Supply support.
  - *International Mode:* Multi-currency selector, optional Tax ID / VAT / EIN label, flexible single/custom tax rate or zero-tax/export mode, and international numbering format for amount in words.
- **Client-Side Persistence & Control:** Optional browser-only `localStorage` auto-save for draft convenience, paired with a prominent **"Clear All"** button that wipes all stored browser data immediately, plus an explicit privacy/no-server-storage notice.
- **Live Preview & PDF Export:** Real-time WYSIWYG invoice preview and instant client-side PDF generation/download.

### Out of Scope (Post-MVP / Subscription Phase)
- User authentication, accounts, and cloud/database storage.
- Saved customer directories, item catalogs, and invoice history.
- Payment gateway integrations, automated email dispatch, and recurring invoices.
- Government API integrations (e.g., India GST e-Invoicing IRN/QR API, GSTN filing).
- Custom multi-template libraries, team collaboration, and analytics dashboards.
