# PROJECT AUDIT REPORT — Carpet Haven (`carpet-haven-nextjs`)

**Audit Date:** December 7, 2026  
**Workspace:** `c:\Software\Looms`  
**Audit Scope:** Full-stack codebase inspection (Frontend, Backend APIs, Database Models, Auth, Security, Integrations, Build & Quality Checks)  
**Production Readiness Verdict:** **NOT READY FOR PRODUCTION**

---

## 1. Executive Summary

Carpet Haven (`carpet-haven-nextjs` v2.0.0) is a Next.js 15 App Router e-commerce storefront and admin dashboard for luxury carpets, backed by MongoDB (Mongoose) and Cloudinary.

While the storefront UI is visually polished and compiles cleanly (`npx tsc --noEmit` and `npm run build` both exit `0`), **the application is not production-ready**. It exhibits critical security vulnerabilities—most notably a forgeable static admin session cookie (`bhadohi_admin_session=valid`), unauthenticated destructive endpoints (`/api/upload`, `/api/seed`), and client-trusted order pricing (`/api/orders`)—alongside major functional gaps in e-commerce operations (no payment gateway, non-persistent cart/wishlist initialized with a hardcoded item, fake currency symbol switching without conversion, non-functional coupon/compare/language controls, and no customer authentication).

### Key Metrics at a Glance
- **TypeScript (`npx tsc --noEmit`):** Passed (0 errors)
- **Production Build (`npm run build`):** Passed (21 static/dynamic routes compiled)
- **Linting (`npm run lint`):** Failed (Exit code 1 — ESLint is not configured in the repository)
- **Dependency Audit (`npm audit --omit=dev`):** 2 vulnerabilities reported (1 moderate, 1 high via `next` -> `postcss <=8.5.22`)
- **Automated Tests:** None (0 unit, integration, API, or E2E tests)
- **Critical / High Security Issues:** 5 Critical, 4 High

---

## 2. Project Overview

The project implements an online carpet storefront featuring:
- A homepage with hero banner, category grid, featured/trending product carousels, countdown banner, testimonials, and blog articles.
- Collection pages (`/collections/[[...slug]]`) with client-side filtering (category, color, size, material, weave, room, stock, price range), sorting, layout toggles, and pagination.
- Product detail pages (`/products/[slug]`) with multi-angle gallery, size/color variants, 1-click rug pad upsell, 12x12" texture swatch ordering, and a custom-size quote calculator.
- Shopping cart drawer and `/cart` checkout page persisting orders to MongoDB.
- Admin dashboard (`/admin`) for product CRUD, Cloudinary image uploads, order status management, and custom-size request viewing.
- Static informational pages (`/pages/about-us`, `/pages/faqs`, `/pages/contact`, `/pages/wishlist`) and blog pages (`/blogs/news`, `/blogs/news/[slug]`).

---

## 3. Technology Stack

| Layer | Technology | Version / Notes |
|---|---|---|
| Framework | Next.js (App Router) | `^15.1.6` (resolved `15.5.29` in build) |
| UI Library | React / React DOM | `^18.3.1` |
| Language | TypeScript | `~5.6.2` (`strict: true`) |
| Styling | Tailwind CSS + PostCSS + Autoprefixer | `^3.4.17` |
| Icons | `lucide-react` | `^0.468.0` |
| Database / ODM | MongoDB + Mongoose | `^8.9.5` |
| Media Storage | Cloudinary SDK (`cloudinary`) | `^2.5.1` |
| Package Lockfiles | `package-lock.json` **and** `pnpm-lock.yaml` | Duplicate lockfiles present |

---

## 4. Architecture Overview

The application uses a monolithic Next.js 15 App Router architecture:

1. **Server Components (`src/app/**/page.tsx`):**
   - `HomePage`, `CollectionPage`, `ProductPage`, `BlogListPage`, and `BlogDetailPage` use `export const dynamic = 'force-dynamic'`.
   - They connect directly to MongoDB via `connectDB()` (`src/lib/mongodb.ts`) and query Mongoose models (`ProductModel`, `CategoryModel`, `BlogPostModel`).
   - If the database is empty or unreachable, they silently fall back to static arrays in `src/data/catalog.ts`.
2. **Client State (`src/context/StoreContext.tsx`):**
   - Holds `cart`, `wishlist`, `currency`, `isCartOpen`, `isSearchOpen`, and `quickViewProduct` in React `useState` only (in-memory, non-persistent).
3. **API Route Handlers (`src/app/api/**/route.ts`):**
   - Handle form submissions (`POST /api/orders`, `POST /api/contact`, `POST /api/newsletter`, `POST /api/custom-size`), catalog reads (`GET /api/products`), Cloudinary uploads (`POST /api/upload`), DB seeding (`GET`/`POST /api/seed`), health check (`GET /api/health`), and admin operations (`/api/admin/auth`, `/api/admin/products`, `/api/admin/products/[id]`).
4. **Database Layer (`src/models/*.ts`):**
   - Mongoose schemas for `Product`, `Category`, `BlogPost`, `Order`, `Newsletter`, `Contact`, and `CustomSize`.

---

## 5. Complete Folder Structure Analysis

```text
c:\Software\Looms\
├── .env.local                          # Env keys: CLOUDINARY_*, MONGODB_URI, ADMIN_PASSWORD
├── .gitignore                          # Ignores node_modules, .next, out, dist, .env*.local
├── CARPET_ECOMMERCE_THEME_RESEARCH.md  # Reference research doc
├── next.config.mjs                     # Remote image patterns (res.cloudinary.com, carpet-haven.myshopify.com, images.unsplash.com)
├── package.json                        # Scripts & dependencies
├── package-lock.json / pnpm-lock.yaml  # ISSUE: Dual lockfiles
├── tailwind.config.ts                  # Custom brand palette & layout tokens
├── tsconfig.json                       # Strict TS config with @/* -> ./src/*
└── src/
    ├── app/
    │   ├── globals.css                 # Tailwind directives, SVG patterns, marquee animation
    │   ├── layout.tsx                  # Root layout, Google Fonts (Open Sans), StoreProvider, Header/Footer/Drawers
    │   ├── page.tsx                    # Homepage (Server Component)
    │   ├── robots.ts                   # Disallows /admin, /api/
    │   ├── sitemap.ts                  # Static catalog-based sitemap (does not query MongoDB)
    │   ├── admin/page.tsx              # Admin Dashboard (Client Component)
    │   ├── blogs/news/
    │   │   ├── page.tsx                # Blog list
    │   │   └── [slug]/page.tsx         # Blog detail
    │   ├── cart/page.tsx               # Cart & Checkout form
    │   ├── collections/[[...slug]]/page.tsx # Category & all-products listing
    │   ├── pages/
    │   │   ├── about-us/page.tsx       # Static About page
    │   │   ├── contact/page.tsx        # Contact form page
    │   │   ├── faqs/page.tsx           # Static FAQ page
    │   │   └── wishlist/page.tsx       # Wishlist page (reads static PRODUCTS only)
    │   ├── products/[slug]/page.tsx    # Product detail page
    │   └── api/
    │       ├── health/route.ts         # DB connectivity check
    │       ├── products/route.ts       # Public product search/filter API
    │       ├── orders/route.ts         # Order creation (public) & admin list/status update
    │       ├── custom-size/route.ts    # Custom size request creation (public) & admin list
    │       ├── contact/route.ts        # Contact form submission
    │       ├── newsletter/route.ts     # Newsletter subscription
    │       ├── seed/route.ts           # Unprotected DB & Cloudinary seeder
    │       ├── upload/route.ts         # Unprotected Cloudinary upload endpoint
    │       └── admin/
    │           ├── auth/route.ts       # Static-cookie admin auth
    │           └── products/
    │               ├── route.ts        # Admin list & create product
    │               └── [id]/route.ts   # Admin update & delete product
    ├── components/
    │   ├── CartDrawer.tsx              # Slide-over cart drawer
    │   ├── CollectionClient.tsx        # Filterable/sortable product grid
    │   ├── Footer.tsx                  # Site footer + newsletter form
    │   ├── Header.tsx                  # Sticky header, mega-menu, search overlay, mobile drawer
    │   ├── HomeClient.tsx              # Homepage sections
    │   ├── ProductCard.tsx             # Product grid/list card
    │   ├── ProductDetailClient.tsx     # Product gallery, variants, custom-size modal, sticky bar
    │   └── QuickViewModal.tsx          # Product quick-view modal
    ├── context/
    │   └── StoreContext.tsx            # Client-side cart, wishlist, currency, modal state
    ├── data/
    │   └── catalog.ts                  # Static fallback data & TypeScript interfaces
    ├── lib/
    │   ├── cloudinary.ts               # Cloudinary v2 config & uploadRemoteImage helper
    │   ├── mongodb.ts                  # Cached Mongoose connection helper
    │   └── seedData.ts                 # Idempotent/forced DB seeder + Cloudinary uploader
    └── models/
        ├── BlogPost.ts                 # BlogPost schema
        ├── Category.ts                 # Category schema
        ├── CustomSize.ts               # CustomSize schema
        ├── Order.ts                    # Order, Newsletter, Contact schemas (3 models in 1 file)
        └── Product.ts                  # Product schema
```

### Structural Findings
- **Poor Model Organization:** `src/models/Order.ts` defines three unrelated models (`OrderModel`, `NewsletterModel`, `ContactModel`).
- **Dual Lockfiles:** Both `package-lock.json` and `pnpm-lock.yaml` exist, risking dependency drift between environments.
- **Unnecessary/Dead `src/app/api/products/route.ts`:** The frontend never calls `/api/products` (pages query Mongoose directly in Server Components, and `Header.tsx` search filters static `PRODUCTS`).
- **Hardcoded Fallback URLs:** `src/app/api/admin/products/route.ts` hardcodes a specific Cloudinary URL (`https://res.cloudinary.com/rpdxkihi/image/upload/...`) and `src/app/admin/page.tsx` hardcodes `Cloudinary (rpdxkihi)` in UI text.

---

## 6. Module-wise Feature Audit

| Module / Feature | Status | Verification Summary |
|---|---|---|
| **Homepage (`HomePage` / `HomeClient`)** | **PARTIALLY IMPLEMENTED** | Loads categories/products/blogs from MongoDB with static fallback. Testimonial pagination dots (`testimonialPage`) do nothing visually; countdown timer resets on reload; partner logos (`hopin`, `MAGNA`, `BOSCH`, `Continental`, `DENSO`) are unrelated template placeholders. |
| **Header Navigation & Search** | **PARTIALLY IMPLEMENTED** | Links work, but search overlay queries static `PRODUCTS` instead of MongoDB; language switcher (`EN English` / `FR Français`) only toggles button label with no translation; currency switcher changes symbol (`Rs.`/`$`) without rate conversion; social links are `#` anchors; Account icon routes to `/pages/wishlist`. |
| **Product Catalog & Filtering (`CollectionClient`)** | **PARTIALLY IMPLEMENTED** | Multi-facet filtering, sorting, grid/list layout, and pagination work client-side. Price slider is capped at `999` regardless of actual product prices; category counts use `cat.count` static field rather than live product count. |
| **Product Detail (`ProductDetailClient`)** | **PARTIALLY IMPLEMENTED** | Size variants, color selection, rug pad upsell, texture swatch, zoom modal, and sticky bar work. Invalid `/products/[slug]` falls back to `allProducts[0]` instead of 404; Reviews tab shows 1 hardcoded fake review; `Add compare` links to `/collections/all`; `Share` links are `#`; delivery date (`Dec 12 - Dec 16`) is hardcoded. |
| **Quick View Modal (`QuickViewModal`)** | **PARTIALLY IMPLEMENTED** | Opens and adds to cart, but lacks size variant selection and fails to reset `selectedColor`/`qty` when switching products. |
| **Shopping Cart (`StoreContext` & `CartDrawer`)** | **PARTIALLY IMPLEMENTED** | Add/remove/qty/rug-pad work in memory. Cart initializes with `PRODUCTS[0]` on every reload and is not persisted (`localStorage` or DB). Drawer `Note` and `Coupon` tools are local UI only (`Coupon` marks "Applied!" for any text without discounting subtotal or passing to checkout). |
| **Checkout & Orders (`/cart`, `POST /api/orders`)** | **PARTIALLY IMPLEMENTED** | Saves order to MongoDB `orders` collection. No payment gateway, no server-side price/item validation, no error UI if API fails, and confirmation displays developer text `"Order Saved to MongoDB"`. |
| **Custom Size Calculator (`CustomSizeModal`, `/api/custom-size`)** | **PARTIALLY IMPLEMENTED** | Calculates estimate and saves to MongoDB `customsizes`. No error/loading feedback in modal; admin cannot update request `status` (schema has `status: 'pending'` but no PATCH endpoint or UI). |
| **Wishlist (`/pages/wishlist`)** | **BROKEN** | Stores IDs in non-persistent React state and filters static `PRODUCTS` only—admin-created MongoDB products can be wishlisted on cards/PDP but will never appear on `/pages/wishlist`. |
| **Blog (`/blogs/news`, `/blogs/news/[slug]`)** | **PARTIALLY IMPLEMENTED** | Reads from MongoDB/static fallback. Invalid slug falls back to `posts[0]` instead of 404; `comments` count is static with no commenting system; no admin UI to manage blog posts. |
| **Contact Form (`/pages/contact`, `POST /api/contact`)** | **PARTIALLY IMPLEMENTED** | Saves inquiry to MongoDB `contacts`. No email notification to store owner, no admin UI to view contact submissions, no error state shown on API failure. |
| **Newsletter (`Footer`, `POST /api/newsletter`)** | **PARTIALLY IMPLEMENTED** | Upserts email into MongoDB `newsletters`. No email format validation beyond HTML `type="email"` and non-empty string check; no admin export/view or ESP integration. |
| **Admin Auth (`/admin`, `/api/admin/auth`)** | **BROKEN** | Uses a static cookie value `bhadohi_admin_session=valid` (trivially forgeable) and a hardcoded fallback password `'bhadohi-admin-2026'`. |
| **Admin Dashboard (`/admin`)** | **PARTIALLY IMPLEMENTED** | Product create/update/delete, Cloudinary upload, order viewing, and order status updates work. Missing: product edit modal for full fields, order deletion/search/pagination, contact & newsletter viewers, custom-size status management, and error banners on failed API calls. |
| **Media Upload (`/api/upload`)** | **BROKEN** (Security) | Uploads to Cloudinary, but completely unauthenticated with no file-type or size validation. |
| **Database Seeding (`/api/seed`)** | **BROKEN** (Security) | Seeds DB and uploads assets to Cloudinary, but `GET`/`POST` endpoints are completely unauthenticated. |
| **Customer Accounts / Auth** | **NOT IMPLEMENTED** | No customer registration, login, order history, or saved addresses. |
| **Payment Gateway** | **NOT IMPLEMENTED** | Footer displays payment badges (`Amazon Pay`, `Apple Pay`, `Mastercard`, `PayPal`, `VISA`), but checkout has zero payment processing. |

---

## 7. Frontend Audit

### Findings
- **FE-01 (High) — Non-persistent Cart & Pre-populated Cart Item (`src/context/StoreContext.tsx:49-65`):** `cart` initializes with `[PRODUCTS[0]]` on every page load, and neither `cart`, `wishlist`, nor `currency` is synced to `localStorage`. Refreshing loses all user cart edits and wishlist items.
- **FE-02 (High) — Currency Toggle Does Not Convert Prices (`src/context/StoreContext.tsx:182-193`):** `formatPrice` only swaps `Rs.` for `$` without applying an exchange rate, displaying identical numeric amounts in PKR and USD.
- **FE-03 (High) — Wishlist Page Ignores MongoDB Products (`src/app/pages/wishlist/page.tsx:10`):** Filters static `PRODUCTS` instead of fetching or receiving DB products.
- **FE-04 (Medium) — Header Search Ignores MongoDB Products (`src/components/Header.tsx:30-36`):** Live search dropdown filters static `PRODUCTS`, missing any product created or edited in `/admin`.
- **FE-05 (Medium) — Stale State in `QuickViewModal` (`src/components/QuickViewModal.tsx:11-12`):** `selectedColor` and `qty` are not reset when `quickViewProduct` changes, and `sizes` variants are not selectable in Quick View.
- **FE-06 (Medium) — Non-Functional UI Controls:**
  - `Header.tsx:69-75`: Language switcher toggles label between `EN English` and `FR Français` with zero localization.
  - `CartDrawer.tsx:183-219`: Delivery `Note` and `Coupon` inputs are disconnected from `/cart` and `/api/orders`; coupon accepts any string and shows `"Applied!"` with no discount.
  - `HomeClient.tsx:452-464`: Testimonial carousel dots update `testimonialPage` state, which is never used to slice or translate `TESTIMONIALS`.
  - `ProductCard.tsx:89-95` & `ProductDetailClient.tsx:229-231`: "Compare" buttons link to product detail or `/collections/all` without any comparison feature.
  - `Header.tsx:46-58`, `Footer.tsx:56-71`, `ProductDetailClient.tsx:415-423`: Social and share links use dead `#` anchors.
- **FE-07 (Medium) — Missing Error & Loading States:** `CartPage.tsx`, `ContactPage.tsx`, and `ProductDetailClient.tsx` (`handleCustomSubmit`) do not display error messages when `fetch` fails or returns non-2xx status codes.
- **FE-08 (Low) — Inconsistent Image Handling & Overlapping Badges:** `ProductCard.tsx` places both the `Sold Out` badge and hover action buttons at `top-2.5 right-2.5`. `CollectionClient.tsx` hardcodes `maxPrice = 999`. `HomeClient.tsx:468-476` displays automotive/tech brand logos (`BOSCH`, `MAGNA`, `DENSO`, `Continental`, `hopin`).

---

## 8. Backend Audit

- **BE-01 (Critical) — Client-Trusted Order Pricing & Totals (`src/app/api/orders/route.ts:14-33`):** `POST /api/orders` stores `items`, `price`, and `subtotal` directly from the request body without looking up `ProductModel` in MongoDB or recalculating totals server-side.
- **BE-02 (High) — Mass Assignment on Product Update (`src/app/api/admin/products/[id]/route.ts:19-20`):** `PATCH` passes the raw `req.json()` object directly into `ProductModel.findOneAndUpdate({ id }, updates, { new: true })`, allowing modification of any field (including `id`, `_id`, or arbitrary properties).
- **BE-03 (Medium) — ReDoS Risk in Search Query (`src/app/api/products/route.ts:18-24`):** User-supplied `q` parameter is passed unescaped into `$regex: q`, allowing catastrophic backtracking or regex errors.
- **BE-04 (Medium) — Missing Input Validation:**
  - `POST /api/orders` allows empty `items` arrays, negative quantities/prices, and missing customer fields (`customerEmail` defaults to `''`).
  - `POST /api/custom-size` does not validate `widthFt`/`lengthFt` bounds or verify `productId` exists.
  - `POST /api/newsletter` does not validate email syntax beyond `typeof email === 'string'`.
  - `PATCH /api/orders` does not validate `status` against an allowlist (`confirmed`, `weaving`, `shipped`, `delivered`, `cancelled`).
- **BE-05 (Low) — Unused Endpoint:** `GET /api/products` is not called by any frontend page or component.

---

## 9. API Audit

| Endpoint | Methods | Auth Check | Input Validation | Status Codes | Issues |
|---|---|---|---|---|---|
| `/api/health` | `GET` | Public | N/A | `200`, `500` | Exposes raw DB error message on 500. |
| `/api/products` | `GET` | Public | None | `200`, `500` | Unescaped `$regex` on `q`; unused by frontend; no pagination. |
| `/api/orders` | `GET`, `POST`, `PATCH` | `GET`/`PATCH`: Broken cookie; `POST`: Public | Minimal | `200`, `201`, `401`, `500` | Client-trusted prices/subtotal; no `status` enum check; no order ID check on `PATCH`. |
| `/api/custom-size` | `GET`, `POST` | `GET`: Broken cookie; `POST`: Public | None | `200`, `201`, `401`, `500` | Missing dimension/email validation; no `PATCH` to update `status`. |
| `/api/contact` | `POST` | Public | Basic truthiness | `201`, `400`, `500` | No email format check; no rate limiting. |
| `/api/newsletter` | `POST` | Public | `typeof email === 'string'` | `200`, `400`, `500` | No email regex validation. |
| `/api/upload` | `POST` | **NONE** | None | `200`, `400`, `500` | Unauthenticated Cloudinary upload; no file size/MIME validation. |
| `/api/seed` | `GET`, `POST` | **NONE** | None | `200`, `500` | Unauthenticated DB overwrite & bulk Cloudinary upload trigger. |
| `/api/admin/auth` | `GET`, `POST`, `DELETE` | Public | None | `200`, `400`, `401` | Static cookie `'valid'`; hardcoded fallback password. |
| `/api/admin/products` | `GET`, `POST` | Broken cookie | `title` required | `200`, `201`, `400`, `401`, `500` | No pagination; hardcodes fallback image URL. |
| `/api/admin/products/[id]` | `PATCH`, `DELETE` | Broken cookie | None | `200`, `401`, `404`, `500` | Mass assignment in `PATCH`; `DELETE` returns `200` even if product not found. |

---

## 10. Database Audit

### Schemas Inspected
- `ProductModel` (`src/models/Product.ts`): Unique indexes on `id` and `slug`. No indexes on `categorySlug`, `isFeatured`, `isTrending`, or text search fields.
- `CategoryModel` (`src/models/Category.ts`): Unique indexes on `id` and `slug`. `count` is a static number, not dynamically synchronized when products are added/deleted in `/admin`.
- `BlogPostModel` (`src/models/BlogPost.ts`): Unique indexes on `id` and `slug`.
- `OrderModel` (`src/models/Order.ts`): Embedded `items` array; `productId` is a plain `String` without `ref` or foreign key integrity; `status` is an unconstrained `String` (no `enum`). No index on `createdAt` or `customerEmail`.
- `NewsletterModel` (`src/models/Order.ts`): Unique index on `email`.
- `ContactModel` (`src/models/Order.ts`): Basic `name`, `email`, `message` strings.
- `CustomSizeModel` (`src/models/CustomSize.ts`): `productId` is a plain `String`; `status` defaults to `'pending'` with no `enum`.

### Data Integrity & Scalability Gaps
- **Category Count Drift:** Adding or deleting products in `/api/admin/products` never updates `CategoryModel.count`.
- **No Stock / Inventory Tracking:** `inStock` is a boolean only; placing an order never checks `inStock` or decrements inventory counts.
- **Unbounded Queries:** `ProductModel.find()`, `OrderModel.find()`, and `CustomSizeModel.find()` fetch all documents without `.limit()` or pagination.
- **Cold-Start Connection Risk:** `src/lib/mongodb.ts` sets `bufferCommands: false` and caches `cached.promise`, but if initial `mongoose.connect()` rejects, `cached.promise` is not cleared on failure, which can permanently poison subsequent requests in the same serverless/Node instance until restart.

---

## 11. Authentication and Authorization Audit

- **Admin Authentication (`src/app/api/admin/auth/route.ts`):**
  - **Forgeable Session Token:** Sets `bhadohi_admin_session=valid`. Every admin route checks `req.cookies.get('bhadohi_admin_session')?.value === 'valid'`. Any attacker can bypass authentication by sending `Cookie: bhadohi_admin_session=valid`.
  - **Hardcoded Fallback Password:** `process.env.ADMIN_PASSWORD || 'bhadohi-admin-2026'` allows login with a public default if the env var is missing.
  - **Missing `secure` Cookie Flag:** Cookie options (`httpOnly: true, sameSite: 'lax', path: '/'`) omit `secure: process.env.NODE_ENV === 'production'`.
  - **No Brute-Force Protection:** `POST /api/admin/auth` has no rate limiting or account lockout.
- **Customer Authentication:** Not implemented.

---

## 12. Security Audit

| ID | Severity | Location | Description & Impact | Recommended Remediation |
|---|---|---|---|---|
| **SEC-01** | **CRITICAL** | `src/app/api/admin/auth/route.ts`, `src/app/api/admin/products/**`, `src/app/api/orders/route.ts`, `src/app/api/custom-size/route.ts` | **Broken Authentication / Forgeable Admin Cookie:** Admin session is a static string `'valid'`. Any user can forge `Cookie: bhadohi_admin_session=valid` to read all customer PII/orders, modify/delete products, and alter order statuses. | Replace with signed HMAC/JWT tokens (e.g., `jose`) using a strong `SESSION_SECRET`, set `secure` in production, and remove the hardcoded password fallback. |
| **SEC-02** | **CRITICAL** | `src/app/api/upload/route.ts` | **Unauthenticated Arbitrary File/URL Upload:** `POST /api/upload` has no auth check, no MIME allowlist, and no file size limit. Attackers can abuse Cloudinary storage/quota or trigger SSRF via `imageUrl`. | Require verified admin auth, restrict to `multipart/form-data` with MIME/size validation, and validate/restrict remote URLs if supported. |
| **SEC-03** | **CRITICAL** | `src/app/api/seed/route.ts` | **Unauthenticated Database Seed Endpoint:** `GET /api/seed?force=true` and `POST /api/seed` are public, allowing anyone to overwrite catalog data and trigger bulk Cloudinary uploads. | Remove `/api/seed` in production or protect with admin auth and disable `force` in production. |
| **SEC-04** | **CRITICAL** | `src/app/api/orders/route.ts` | **Client-Side Price Tampering:** `POST /api/orders` trusts client-submitted `items[].price` and `subtotal`. An attacker can submit an order for `subtotal: 0` or `1` for any carpet. | Look up `ProductModel` by `productId` on the server, verify `inStock`, compute variant/rug-pad/swatch prices server-side, and calculate `subtotal` on the server. |
| **SEC-05** | **CRITICAL** | `src/app/api/admin/auth/route.ts:13` | **Hardcoded Default Admin Credential:** Fallback `'bhadohi-admin-2026'` in source code. | Fail closed (return 500 / deny login) if `ADMIN_PASSWORD` is not configured. |
| **SEC-06** | **HIGH** | `src/app/api/admin/products/[id]/route.ts:19-20` | **Mass Assignment:** `PATCH` passes raw `req.json()` directly to `findOneAndUpdate`. | Whitelist allowed fields (e.g., via Zod schema) before updating. |
| **SEC-07** | **HIGH** | `src/app/api/products/route.ts:18-24` | **ReDoS via Unescaped `$regex`:** `q` parameter is used directly in MongoDB `$regex`. | Escape regex metacharacters (`q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')`) or use MongoDB text index. |
| **SEC-08** | **HIGH** | `next.config.mjs` / All routes | **Missing Security Headers & Rate Limiting:** No CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, or API rate limiting on `/api/admin/auth`, `/api/orders`, `/api/contact`, `/api/newsletter`. | Add security headers in `next.config.mjs` and rate limiting middleware (e.g., Upstash/Redis or edge limiter). |
| **SEC-09** | **HIGH** | `package.json` (`next` -> `postcss`) | **Known Dependency Vulnerabilities:** `npm audit --omit=dev` reports 2 vulnerabilities (1 moderate, 1 high) in `next`'s bundled `postcss <=8.5.22`. | Upgrade `next` to a patched release and test thoroughly. |
| **SEC-10** | **MEDIUM** | Multiple API routes | **Internal Error Message Exposure:** `error.message` from Mongoose/Cloudinary is returned directly in 500 JSON responses. | Log full error server-side and return generic error messages to clients. |

---

## 13. Third-Party Integration Audit

| Integration | Configured? | Frontend Connected? | Backend Connected? | Env Vars Used? | Findings |
|---|---|---|---|---|---|
| **MongoDB Atlas (`mongoose`)** | Yes | Indirectly via Server Components & APIs | Yes (`src/lib/mongodb.ts`) | Yes (`MONGODB_URI`) | Connection cache does not reset `cached.promise` on connection failure. |
| **Cloudinary (`cloudinary`)** | Yes | Yes (`/admin` upload inputs) | Yes (`src/lib/cloudinary.ts`, `/api/upload`, `seedData.ts`) | Yes (`CLOUDINARY_*`) | `/api/upload` lacks auth and validation; `seedData.ts` falls back to original URLs silently on upload error. |
| **Payment Gateways** | No | Static badges in `Footer.tsx` only | No | No | No Stripe, JazzCash, PayFast, or COD confirmation flow exists. |
| **Email / Transactional Mail** | No | Forms exist (`/pages/contact`, `/cart`, footer newsletter) | Saved to DB only | No | No order confirmation emails, contact alerts, or custom-size notifications are sent. |
| **Analytics / Monitoring** | No | No | No | No | No error tracking (e.g., Sentry) or web analytics. |

---

## 14. Performance & Scalability Audit

- **Unbounded Collection Queries:** Server Components (`HomePage`, `CollectionPage`, `ProductPage`) and `/api/orders` call `.find().lean()` with no limit or projection, loading entire collections into memory on every request (`force-dynamic` disables static caching).
- **Raw `<img>` Tags:** `Header.tsx`, `HomeClient.tsx`, `CartDrawer.tsx`, `QuickViewModal.tsx`, `CartPage.tsx`, and `admin/page.tsx` use standard `<img>` instead of `next/image`, bypassing automatic resizing, WebP/AVIF optimization, and lazy loading.
- **Client-Side Filtering Only:** `CollectionClient.tsx` receives all products from the server and filters/paginates in browser memory. This will degrade as catalog size grows beyond a few hundred items.
- **No Caching Strategy:** Every page uses `export const dynamic = 'force-dynamic'`, forcing a fresh MongoDB round-trip on every page view instead of ISR (`revalidate`) with on-demand `revalidatePath` on admin edits.

---

## 15. Code Quality & Maintainability

- **ESLint Not Configured:** Running `npm run lint` fails because no ESLint config or `eslint` package is installed.
- **Duplicated Fallback Data Fetching:** `HomePage`, `CollectionPage`, `ProductPage`, `BlogListPage`, and `BlogDetailPage` each duplicate the same `try { await connectDB(); ... JSON.parse(JSON.stringify(...)) } catch` pattern.
- **No Schema Validation Library:** Neither `zod` nor `joi` is used; request bodies are cast ad hoc (`Number(body.price)`, `body.items || []`).
- **Developer/Placeholder Copy in Production UI:** `"Order Saved to MongoDB"` (`CartPage.tsx:74`), `"Connected to MongoDB Atlas & Cloudinary (rpdxkihi)"` (`admin/page.tsx:233`), `"+001 123 456 789"` / `"exampleinfo@gmail.com"` (`Footer.tsx:153,157`), and automotive logos (`HomeClient.tsx:470-474`).

---

## 16. Testing & Quality Assurance

| Check | Command | Result | Details |
|---|---|---|---|
| TypeScript Check | `npx tsc --noEmit` | **PASS** (exit 0) | No type errors. |
| Production Build | `npm run build` | **PASS** (exit 0) | All 21 routes compiled; First Load JS ~103–123 kB. |
| Linter | `npm run lint` | **FAIL** (exit 1) | `next lint` prompts for initial ESLint setup; no config exists. |
| Security Audit | `npm audit --omit=dev` | **WARN** (exit 1) | 2 vulnerabilities (1 moderate, 1 high) in `next` -> `postcss`. |
| Automated Tests | N/A | **NOT IMPLEMENTED** | Zero unit, integration, API, or E2E test files exist in the repository. |

---

## 17. End-to-End Workflow Audit

1. **Browse → Search → Product Detail → Cart → Checkout:**
   - **Breaks at Search:** Header search only searches static `PRODUCTS`, missing admin-added DB products.
   - **Breaks at Invalid Slug:** `/products/non-existent` silently renders `allProducts[0]` instead of 404.
   - **Breaks at Persistence:** Refreshing the page resets the cart to `PRODUCTS[0]`.
   - **Breaks at Checkout:** No payment step; clicking `PLACE ORDER` trusts client prices and saves `status: 'confirmed'` directly; no error feedback if API fails; no confirmation email.
2. **Product Card / PDP → Wishlist → Wishlist Page:**
   - **Breaks on DB Products & Refresh:** Wishlist IDs are lost on refresh, and `/pages/wishlist` only filters static `PRODUCTS`, hiding any MongoDB-only products.
3. **Product Detail → Custom Size Request → Admin Review:**
   - **Breaks at Feedback & Lifecycle:** Modal lacks error handling; admin can view requests but cannot update `status` or respond.
4. **Admin Login → Upload Image → Create Product → Storefront:**
   - **Breaks at Security:** Auth cookie is forgeable (`bhadohi_admin_session=valid`), and `/api/upload` is completely unauthenticated.

---

## 18. Business Logic Audit

From a real-world e-commerce perspective, the application is **a visual prototype with partial database persistence**, not an operational store:
- **No Payment or COD Verification:** Orders are marked `confirmed` immediately upon form submission without payment authorization, phone number collection, or email verification.
- **No Exchange Rate Logic:** Switching between PKR (`Rs.`) and USD (`$`) does not convert prices, creating a severe pricing error (e.g., selling a $450 rug for Rs. 450, or vice versa).
- **No Inventory/SKU Management:** Variant-level stock (e.g., `5×7 ft` out of stock while `8×10 ft` is in stock) is not modeled; `inStock` is a single boolean on the product.
- **Misleading Storefront Claims:** Countdown timers reset per session, delivery dates are hardcoded (`Dec 12 - Dec 16`), and coupon codes claim `"Applied!"` without applying any discount.

---

## 19. Missing Features

- Cryptographically signed session/JWT authentication for admin + customer authentication (login/register/order history).
- Payment gateway integration (Stripe / PayFast / JazzCash / COD workflow).
- Real server-side discount/coupon validation and currency conversion.
- Transactional email notifications (order confirmation, shipping updates, contact alerts, custom size quotes).
- Product reviews submission and moderation.
- Product comparison functionality.
- Multi-language i18n (or removal of the fake language toggle).
- Admin management for blog posts, categories, contact inquiries, newsletter subscribers, and custom-size request statuses.
- Automated test suite and ESLint configuration.

---

## 20. Broken and Incomplete Functionality

1. **Admin Auth (`src/app/api/admin/auth/route.ts`):** Static `'valid'` cookie and hardcoded fallback password.
2. **Wishlist (`/pages/wishlist`):** Reads static `PRODUCTS` instead of MongoDB; state lost on reload.
3. **Header Search (`src/components/Header.tsx`):** Searches static `PRODUCTS` instead of MongoDB.
4. **Cart Persistence (`src/context/StoreContext.tsx`):** Hardcoded initial item `PRODUCTS[0]`; no `localStorage` persistence.
5. **Coupon & Note Tools (`src/components/CartDrawer.tsx`):** UI-only; never discounts or reaches `/api/orders`.
6. **Currency Switcher (`src/context/StoreContext.tsx`):** Changes symbol without converting numeric price.
7. **Testimonial Carousel Dots (`src/components/HomeClient.tsx`):** Updates state without changing displayed testimonials.
8. **Product/Blog 404 Handling (`src/app/products/[slug]/page.tsx`, `src/app/blogs/news/[slug]/page.tsx`):** Falls back to index `0` instead of `notFound()`.
9. **Lint Script (`npm run lint`):** Fails due to missing ESLint setup.

---

## 21. Technical Debt

- Dual lockfiles (`package-lock.json` and `pnpm-lock.yaml`).
- Multiple Mongoose models bundled in `src/models/Order.ts`.
- Repeated DB-fetch + static-fallback boilerplate across 5 Server Component pages.
- Hardcoded Cloudinary cloud name (`rpdxkihi`) and template brand logos (`BOSCH`, `MAGNA`, `DENSO`, `Continental`, `hopin`).
- `dist/` directory present in root alongside `.next/`.

---

## 22. Security Vulnerabilities

Summary of classified findings (see Section 12 for full details):
- **CRITICAL (5):** Forgeable admin cookie (`SEC-01`), unauthenticated `/api/upload` (`SEC-02`), unauthenticated `/api/seed` (`SEC-03`), client-trusted order pricing (`SEC-04`), hardcoded fallback admin password (`SEC-05`).
- **HIGH (4):** Mass assignment on `PATCH /api/admin/products/[id]` (`SEC-06`), unescaped `$regex` ReDoS in `/api/products` (`SEC-07`), missing security headers & rate limiting (`SEC-08`), `next`/`postcss` vulnerabilities (`SEC-09`).
- **MEDIUM (1):** Raw `error.message` exposure in API 500 responses (`SEC-10`).

---

## 23. Scalability Concerns

- `force-dynamic` on all primary pages + unbounded `.find()` queries will saturate MongoDB connections and memory under moderate traffic.
- `src/lib/mongodb.ts` does not reset `cached.promise` on connection error, risking permanent failure in long-lived instances after a transient DB outage.
- Client-side-only filtering in `CollectionClient.tsx` will slow down initial page payloads as the product catalog grows.

---

## 24. Production Readiness Assessment

**Verdict: NOT READY FOR PRODUCTION.**

Deploying this codebase as-is exposes the store to immediate administrative takeover (forgeable cookie), arbitrary Cloudinary abuse, unauthorized database resets, and zero-cost order manipulation, while customers experience non-persistent carts, broken currency math, and fake checkout/coupon flows.

---

## 25. Recommended Improvements

1. **Lock Down Security First:** Implement signed JWT/HMAC admin sessions, protect `/api/upload` and `/api/seed`, enforce server-side order price calculation, and add Zod validation on all API routes.
2. **Fix Core E-Commerce Flows:** Persist cart/wishlist in `localStorage`, remove the hardcoded initial cart item, implement real currency conversion (or single-currency PKR), integrate a payment/COD workflow, and add transactional emails.
3. **Align Data Sources:** Query MongoDB for header search, wishlist, and `sitemap.ts`; return `notFound()` for missing product/blog slugs; synchronize category counts dynamically.
4. **Clean Up UI Placeholders:** Remove fake language switcher, automotive partner logos, hardcoded delivery dates, developer text (`"Order Saved to MongoDB"`), and non-functional coupon/compare/testimonial controls.
5. **Establish Engineering Guardrails:** Configure ESLint, remove duplicate lockfile, add API/integration tests, and configure security headers + ISR caching.

---

## 26. Prioritized Action Plan

### P0 — Critical (Must Fix Before Any Deployment)
1. **Replace Static Admin Session Cookie (`SEC-01`, `SEC-05`):**
   - *What:* Use `jose` (or Node `crypto` HMAC) to sign/verify `bhadohi_admin_session` with a `SESSION_SECRET` env var, add `secure: true` in production, and remove the `'bhadohi-admin-2026'` fallback.
   - *Why:* Prevents trivial admin takeover.
   - *Modules:* `src/app/api/admin/auth/route.ts`, `src/app/api/admin/products/**`, `src/app/api/orders/route.ts`, `src/app/api/custom-size/route.ts`.
   - *Dependencies:* None.
2. **Protect `/api/upload` and `/api/seed` (`SEC-02`, `SEC-03`):**
   - *What:* Enforce admin session verification on both routes; add MIME type and file size limits to `/api/upload`; disable or gate `/api/seed` in production.
   - *Why:* Prevents unauthorized Cloudinary storage abuse and database overwrites.
   - *Modules:* `src/app/api/upload/route.ts`, `src/app/api/seed/route.ts`.
   - *Dependencies:* P0.1 (verified admin auth helper).
3. **Server-Side Order Price & Stock Verification (`BE-01`, `SEC-04`):**
   - *What:* In `POST /api/orders`, fetch each `productId` from `ProductModel`, validate `inStock`, compute variant/rug-pad/swatch prices and `subtotal` server-side.
   - *Why:* Prevents attackers from placing free or tampered-price orders.
   - *Modules:* `src/app/api/orders/route.ts`, `src/app/cart/page.tsx`.
   - *Dependencies:* None.

### P1 — High (Core Functionality & Security Hardening)
4. **Add Input Validation (Zod) & Fix Mass Assignment (`BE-02`, `BE-04`, `SEC-06`):**
   - *What:* Validate request bodies in `PATCH /api/admin/products/[id]`, `POST /api/orders`, `PATCH /api/orders`, `POST /api/custom-size`, `POST /api/contact`, and `POST /api/newsletter`.
   - *Why:* Prevents mass assignment and malformed DB records.
   - *Modules:* All `src/app/api/**/route.ts`.
   - *Dependencies:* None.
5. **Fix Cart & Wishlist Persistence + Remove Pre-seeded Cart Item (`FE-01`, `FE-03`):**
   - *What:* Initialize `cart` as `[]`, sync `cart` and `wishlist` with `localStorage`, and fetch/pass MongoDB products to `/pages/wishlist`.
   - *Why:* Ensures customer cart and wishlist survive page reloads and include DB products.
   - *Modules:* `src/context/StoreContext.tsx`, `src/app/pages/wishlist/page.tsx`.
   - *Dependencies:* None.
6. **Fix Currency Conversion & Remove Fake Coupon/Checkout Gaps (`FE-02`, `FE-06`):**
   - *What:* Apply real exchange rate in `formatPrice` (or lock to one currency), integrate real coupon validation or remove the fake coupon UI, and integrate a payment/COD confirmation flow + phone number field.
   - *Why:* Prevents severe financial/pricing mismatches and incomplete order workflows.
   - *Modules:* `src/context/StoreContext.tsx`, `src/components/CartDrawer.tsx`, `src/app/cart/page.tsx`.
   - *Dependencies:* P0.3.
7. **Escape Regex in `/api/products` & Add Security Headers/Rate Limiting (`SEC-07`, `SEC-08`, `SEC-09`):**
   - *What:* Escape `q` in `/api/products`, add security headers in `next.config.mjs`, add rate limiting on auth/form endpoints, and upgrade `next` to patch `postcss` advisories.
   - *Why:* Mitigates ReDoS, brute-force attacks, and known CVEs.
   - *Modules:* `src/app/api/products/route.ts`, `next.config.mjs`, `package.json`.
   - *Dependencies:* None.

### P2 — Medium (Data Consistency, Performance & UX)
8. **Connect Header Search & Sitemap to MongoDB + Add 404 Handling (`FE-04`):**
   - *What:* Query `/api/products` in `Header.tsx` search, query DB in `sitemap.ts`, and call `notFound()` in `/products/[slug]` and `/blogs/news/[slug]` for unknown slugs.
   - *Why:* Ensures newly added products are searchable and indexed, and invalid URLs return proper 404s.
   - *Modules:* `src/components/Header.tsx`, `src/app/sitemap.ts`, `src/app/products/[slug]/page.tsx`, `src/app/blogs/news/[slug]/page.tsx`.
9. **Fix `QuickViewModal` State, Error Feedback & `mongodb.ts` Promise Reset (`FE-05`, `FE-07`):**
   - *What:* Reset `selectedColor`/`qty` on product change in `QuickViewModal`, add size selector, show API error banners in `CartPage`/`ContactPage`/`ProductDetailClient`, and reset `cached.promise = null` in `connectDB()` catch block.
   - *Why:* Eliminates silent failures and stale modal state.
   - *Modules:* `src/components/QuickViewModal.tsx`, `src/app/cart/page.tsx`, `src/app/pages/contact/page.tsx`, `src/components/ProductDetailClient.tsx`, `src/lib/mongodb.ts`.
10. **Add Transactional Emails & Admin Management for Contact/Custom Size/Categories:**
    - *What:* Send confirmation emails on orders/inquiries, add `PATCH /api/custom-size` for status updates, and dynamically compute category counts.
    - *Why:* Completes operational workflows for store staff and customers.
    - *Modules:* `src/app/admin/page.tsx`, `src/app/api/custom-size/route.ts`, `src/app/api/orders/route.ts`, `src/app/api/contact/route.ts`.

### P3 — Low (Cleanup, Code Quality & Testing)
11. **Remove Template Placeholders & Dead Controls (`FE-06`, `FE-08`):**
    - *What:* Remove automotive partner logos, fake language toggle, hardcoded delivery dates, developer copy (`"Order Saved to MongoDB"`), and wire or remove testimonial dots and compare links.
    - *Modules:* `src/components/HomeClient.tsx`, `src/components/Header.tsx`, `src/components/Footer.tsx`, `src/components/ProductDetailClient.tsx`, `src/app/cart/page.tsx`.
12. **Repo Hygiene, ESLint & Automated Tests:**
    - *What:* Remove duplicate lockfile (`pnpm-lock.yaml` or `package-lock.json`), split `src/models/Order.ts` into separate model files, configure ESLint so `npm run lint` passes, and add API/integration tests for auth, orders, and product CRUD.
    - *Modules:* Root config, `src/models/`, test suite.
