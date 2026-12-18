# InvoiceFlow Design System (Modern & Colorful UI / Tailwind CSS)

Every UI component, view, and layout in this repository follows a modern, vibrant, high-clarity SaaS aesthetic: crisp elevation, purposeful color coding, smooth micro-interactions, and effortless invoicing ergonomics.

## 1. Visual Philosophy
* **Vibrant & Purposeful Color:** Use harmonious gradients (`from-indigo-600 via-violet-600 to-purple-600`) for primary brand identity and hero actions, and assign distinct semantic color families to workflow sections so users can orient at a glance.
* **Depth & Tactile Surfaces:** Use soft layered elevation (`shadow-sm`, `shadow-md`, subtle colored shadows like `shadow-indigo-500/20`), translucent glassmorphic headers (`backdrop-blur-md bg-white/85 dark:bg-slate-900/85`), and soft tinted borders (`border-slate-200/80 dark:border-slate-800`).
* **Modern Rounded Geometry:**
  * Panels, Cards, & Modals: `rounded-2xl`
  * Inputs, Sub-cards, & Primary/Secondary Buttons: `rounded-xl`
  * Status Badges, Mode Pills, & Quick-Action Chips: `rounded-full`
* **Responsive Micro-Interactions:** Smooth `transition-all duration-200`, subtle active/hover elevation, and focus rings (`focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500`). Respect `prefers-reduced-motion`.
* **Crisp Iconography:** Use `lucide-react` icons inside color-tinted rounded icon badges (`w-8 h-8 rounded-xl`) to anchor section headers and empty/status states.

## 2. Workspace Architecture & Layout
* **App Shell:** Fixed left sidebar (`w-64`) with section scroll-spy + completion progress bar, glassmorphic sticky top header (`h-14`), and ambient tinted canvas (`bg-slate-50` with soft radial color washes in light mode; `bg-slate-950` with deep indigo/violet glow in dark mode).
* **Color-Coded KPI Strip:** 4-card summary grid with colored top/side accents and icon badges:
  * **Grand Total:** Indigo / Violet accent & gradient highlight
  * **Total Tax:** Sky / Cyan accent
  * **Line Items & Discounts:** Fuchsia / Amber accent
  * **Due Date & Readiness:** Emerald (ready) / Amber (needs attention, clickable jump to issue)
* **Mobile-First Controls:** Sticky Edit/Preview switcher bar and floating bottom summary/export bar on small viewports.

## 3. Color Palette (Tailwind `slate` + Multi-Hue Semantic Accents)
* **Light Mode:**
  * App Canvas: `bg-slate-50` with subtle indigo/cyan/rose ambient gradients
  * Primary Surface: `bg-white`
  * Elevated / Subtle Surface: `bg-slate-50/80`
  * Primary Ink: `text-slate-900`
  * Secondary Ink: `text-slate-500`
* **Dark Mode:**
  * App Canvas: `bg-slate-950`
  * Primary Surface: `bg-slate-900`
  * Structural Borders: `border-slate-800`
  * Primary Ink: `text-slate-50`
  * Secondary Ink: `text-slate-400`
* **Section & Semantic Accents:**
  * `01 Region & Settings`: Indigo (`indigo-600` / `indigo-500`)
  * `02 From (Business)`: Sky / Blue (`sky-600` / `blue-500`)
  * `03 Bill To (Client)`: Teal / Emerald (`teal-600` / `emerald-500`)
  * `04 Line Items`: Violet / Purple (`violet-600` / `purple-500`)
  * `05 Payment & Terms`: Amber / Rose (`amber-600` / `rose-500`)
* **Invoice Document Themes (Preview & PDF):**
  * Users can pick a colorful document accent theme (`Indigo`, `Emerald`, `Blue`, `Rose`, `Amber`, `Slate`) that styles both the live WYSIWYG A4 preview and the exported vector PDF.

## 4. Typography & Data Clarity
* **Page / Section Titles:** Clean sans-serif (`font-semibold tracking-tight`).
* **Micro-Labels & Eyebrows:** `text-[11px] font-semibold uppercase tracking-wider`.
* **Tabular Financials:** All monetary values, quantities, tax rates, GSTINs, and dates use `font-mono tabular-nums` for vertical alignment.

## 5. UX Ergonomics
* **Scroll-Spy + Progress:** Sidebar highlights the active visible section and tracks readiness progress.
* **Quick Chips:** One-click Due Date presets (`Same Day`, `Net 7`, `Net 15`, `Net 30`, `Net 45`) and Payment Terms templates.
* **Drag-and-Drop Logo Upload:** Interactive dropzone with instant preview thumbnail and one-click clear.
* **Line Item Fluency:** Per-row live calculation breakdown, bottom "Add Line Item" action with auto-focus, duplicate/reorder controls, and instant tax rate selection.
* **Universal Feedback:** Floating toast notifications visible on all screen sizes and one-click "Copy Invoice Summary" to clipboard.
