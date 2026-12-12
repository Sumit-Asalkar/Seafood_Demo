# NS Brother Seafood — Client Demo Storefront & Admin Dashboard

Interactive, client-presentation-ready seafood retail storefront and full operations dashboard built as a static React + Vite frontend ready for Vercel deployment.

> **Demo Disclaimer:** Except for the brand name (`NS Brother Seafood`) and Instagram link (`@ns_brother_seafood`), all product listings, prices, stock quantities, timings, delivery areas, contact numbers, testimonials, and historical orders are **DEMO DATA** stored centrally in `src/config/` and `src/data/`.

---

## Tech Stack
- **React + Vite** (JavaScript, no TypeScript)
- **Tailwind CSS** (`tailwind.config.js` design tokens: Ocean `#087E8B`, Mint `#E7F7F4`, Surface `#FFFFFF`, Page `#F7FAFA`, Coral `#FFB86B`, Ink `#172B36`, Muted `#64748B`, Border `#E5EEEE`)
- **React Router DOM** with `vercel.json` SPA rewrites
- **Lucide React** icons & **Recharts** analytics charts
- **React Hot Toast** notifications
- **Context API + `useReducer`** persisted to LocalStorage (`nsb_demo_v1`)

---

## Demo Admin Access
- **Route:** `/admin/login`
- **ID:** `admin`
- **Password:** `Seafood@2026`
- **Security Note:** Client-side demo credentials are isolated in `src/config/demoAuth.js` and provide **no real security**. A production deployment requires a backend with server-side authentication and access control.

---

## What Was Built (Phases 1 – 7)

### Phase 1: Setup, Branding & Design System
- Tailwind theme tokens, `Manrope` typography, global print & modal CSS (`src/styles/index.css`), and `vercel.json` SPA rewrites.
- Central config files: `src/config/business.js`, `src/config/store.js`, `src/config/demoAuth.js`.
- Shared accessible UI primitives (`Button`, `Input`, `Select`, `Modal`, `Drawer`, `Badge`, `Card`, `Skeleton`, `EmptyState`, `SafeImage`, `ConfirmDialog`) showcased at `/design-system`.

### Phase 2: Storefront Home & Catalogue
- Deterministic seeded dataset (`src/data/seedGenerator.js`) generating 6 categories, 30 products, 170 customers, and 252 orders over 12 months.
- Home page (`/`), Shop page (`/shop`) with URL-synced search/category/availability/sort filters, Categories (`/categories`), Product Detail (`/product/:id`) with stock-capped quantity selector, About (`/about`), and Contact (`/contact`).

### Phase 3: Cart, Checkout & WhatsApp Enquiry
- Persistent Cart Drawer with live stock caps, free-delivery progress, and minimum order alerts.
- Validated Checkout (`/checkout`) generating unique `NSB-YYMMDD-XXXX` Order IDs, deducting base-unit stock, upserting customer records, formatting WhatsApp messages (`src/utils/whatsapp.js`), and opening `https://wa.me/<number>?text=...`.
- Order Success page (`/order-success`) clearly stating: *"This is a demo enquiry. Confirmation happens on WhatsApp."*

### Phase 4: Admin Shell & Login
- `/admin/login` with show/hide password toggle, Remember Me, Demo access box, and security disclaimer.
- `ProtectedRoute` guard protecting all `/admin/*` routes, collapsible sidebar, mobile drawer, breadcrumbs, live notification bell, and persistent `Demo data` badge.

### Phase 5: Products, Orders & Inventory
- Products CRUD (`/admin/products`) with client-side image compression (`<= 800px` Data URL) and LocalStorage usage warnings; edits sync immediately to the storefront.
- Categories CRUD (`/admin/categories`).
- Orders management (`/admin/orders`) with forward-only status workflow (`New → Confirmed → Preparing → Ready for Delivery → Out for Delivery → Delivered`), cancellation with stock restoration, and printable summaries.
- Inventory management (`/admin/inventory`) supporting `kg`, `500 g`, `piece`, and `combo` conversions, Stock In / Stock Out / Adjustment, movement ledger, and strict negative-stock blocking.

### Phase 6: Customers, Analytics & Reports
- Dashboard (`/admin/dashboard`) with 8 computed KPIs and period trends (`Today`, `7 days`, `30 days`, `12 months`) plus 5 Recharts visualizations.
- Customers directory (`/admin/customers`) with order history drawer and computed spend.
- Analytics (`/admin/analytics`) with KPI integrity verification and Reports (`/admin/reports`) with Excel-friendly UTF-8 BOM CSV export and print layout.

### Phase 7: Delivery, Settings & QA
- Delivery Management (`/admin/delivery`) for demo zones, fees, and active dispatch queue.
- Settings (`/admin/settings`) for business profile, Store Open toggle, notification settings, and deterministic Reset Demo Data.

---

## Local Development & Verification

```bash
npm install
npm run dev
npm run build
npm run lint
node tests/verifyCore.mjs
```
