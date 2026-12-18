# Phase 2: Functional Requirements & User Flow

**Project:** Online Invoice Generator  
**Stage:** MVP (Stateless / Client-Side)  
**Last Updated:** 2026-12-18

---

## 1. End-to-End User Flow

1. **Landing & Draft Restoration:**
   - User opens the web app. If a local draft exists in browser `localStorage`, it is restored automatically.
   - A subtle trust banner confirms: *"100% browser-based. Your invoice data is never sent to or stored on any server."*
2. **Mode & Currency Selection:**
   - User selects **India (GST)** (defaults to `INR ₹`) or **International** (supports `USD`, `EUR`, `GBP`, `AUD`, `CAD`, `SGD`, `AED`, etc.).
3. **Invoice Authoring:**
   - **Header:** Document type (`Tax Invoice` / `Bill of Supply` / `Invoice`), Invoice Number (smart default suggestion like `INV-2026-001`, manually editable), Issue Date, Due Date, and optional Logo (kept locally in browser memory/`localStorage` with size limit).
   - **Seller ("From"):** Business Name, Address, Country/State, Tax ID (`GSTIN` in India mode; customizable label like `VAT ID` / `EIN` / `ABN` in International mode), Contact info.
   - **Buyer ("Bill To"):** Client Name, Address, Country/State (Place of Supply), Buyer Tax ID (optional for B2C).
   - **Line Items:** Description, HSN/SAC (India) or SKU (optional), Quantity, Unit, Rate, Discount (% or flat), and Tax Rate (%).
   - **Footer:** Plain-text Payment Details (Bank Name, Account No., IFSC/IBAN/SWIFT, UPI ID), Notes, Terms & Conditions, and Authorized Signatory text.
4. **Live Calculation & Preview:**
   - Calculations update in real time alongside a live A4 invoice preview (split-pane on desktop, tabbed view on mobile).
5. **Export or Reset:**
   - **Download PDF:** Generates a crisp A4 PDF locally (`Invoice_<InvoiceNumber>.pdf`).
   - **Print:** Print-optimized A4 stylesheet.
   - **New Invoice / Clear All:** "New Invoice" optionally clears line items & increments invoice # locally; **"Clear All"** wipes all `localStorage` data and resets the form after confirmation.

---

## 2. Tax & Invoicing Compliance Rules

### India GST Mode
- **Document Types:** `Tax Invoice` (with GST breakup) and `Bill of Supply` (no GST breakup, for exempt/composition sellers).
- **GSTIN Validation:** 15-character alphanumeric format validation with non-blocking inline feedback.
- **Invoice Number Rule:** Visual hint noting GST's 16-character limit (alphanumeric, `-`, `/`).
- **Place of Supply Tax Split:**
  - Seller State == Buyer State (Intra-state) → **CGST (50%) + SGST (50%)**.
  - Seller State != Buyer State (Inter-state) → **IGST (100%)**.
  - Export / LUT toggle → **Zero-rated (0% tax)** with export/LUT declaration note.
- **GST Line & Summary Details:** HSN/SAC code field, standard GST rate presets (`0%`, `5%`, `12%`, `18%`, `28%`, plus custom), tax summary grouped by rate/HSN, optional Reverse Charge (`Yes/No`) indicator, and optional round-off.
- **Amount in Words:** Indian numbering format (*Lakhs / Crores*).

### International Mode
- **Multi-Currency:** Proper symbol and decimal formatting per selected currency.
- **Flexible Tax Labels:** `VAT`, `Sales Tax`, `GST`, or `No Tax`.
- **Flexible Tax ID Labels:** `VAT ID`, `EIN`, `ABN`, `TIN`, or custom.
- **Date Formats:** Selectable `DD/MM/YYYY`, `MM/DD/YYYY`, or `YYYY-MM-DD`.
- **Amount in Words:** International numbering format (*Millions / Billions*).

---

## 3. IT Act / DPDP Act / GDPR Privacy Requirements

- **Zero Server Data Custody:** No backend database, no server-side logging of form inputs, and no third-party analytics tracking invoice fields.
- **Local-Only Draft Persistence:** Form state and optional resized logo (capped, e.g. ≤ 500 KB) are saved solely in browser `localStorage`.
- **Explicit Erasure Control:** Prominent **"Clear All"** button deletes all `localStorage` keys used by the app.
- **Legal Disclosures:** Built-in **Privacy Policy** & **Terms / Tax Disclaimer** modal/page explaining zero server retention and confirming the user is responsible for verifying tax accuracy.

---

## 4. MVP Decisions Locked
- **Payment Details:** Plain-text Bank/UPI fields for MVP (UPI QR code deferred to post-MVP).
- **Invoice Numbering:** Editable manual input with an optional local sequential suggestion on "New Invoice".
