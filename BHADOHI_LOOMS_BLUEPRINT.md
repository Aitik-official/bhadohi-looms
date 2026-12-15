# Bhadohi Looms — Website Features, Functions & Workflows Guide

This document provides a complete operational and technical overview of the **Bhadohi Looms** e-commerce storefront, customer account portal, and admin control center (`c:\Software\Looms`).

---

## 1. System Overview & Brand Identity

- **Brand Name:** Bhadohi Looms (*Elegance Underfoot, Always*)
- **Tech Stack:** Next.js 15 (App Router), React 18, TypeScript, Tailwind CSS, MongoDB (Mongoose), Cloudinary
- **Brand Palette:**
  - Dark Brown (`#392014`) — Text & dark accents
  - Deep Burgundy (`#800D18`) — Primary CTA & active highlights
  - Antique Gold (`#C58B38`) — Borders & luxury accents
  - Warm Beige (`#E9DCC5`) & Ivory (`#FAF7F2`) — Navbar, banners, footer, and page backgrounds
- **Typography:** **Cormorant Garamond** (`h1–h4`, product titles) + **Plus Jakarta Sans** (body, UI, forms, tables)

---

## 2. Storefront & Merchandising Experience

### 2.1 Header & Navigation (`src/components/Header.tsx`)
- **Top Utility Bar:** Social links, shipping announcement, live **Language** selector (`EN English`, `HI Hindi` by default), and live **Currency** selector (`India (INR ₹)` by default), synced from `/api/settings`.
- **Main Navbar:**
  - **Home** (`/`)
  - **Collections** (`/collections/all`) — 3-column mega-menu displaying live MongoDB categories (`showInNavbar !== false`), quick links (`Size Guide`, `Wishlist`, `Shopping Bag`, `Account / Sign In`), and a featured collection card.
  - **Journal** (`/blogs/news`)
  - **About** (`/pages/about-us`)
  - **Policies** dropdown (`/pages/shipping`, `/pages/returns`, `/pages/size-guide`, `/pages/faqs`)
  - **Contact** (`/pages/contact`)
- **Action Icons:** Account (`/account` or `/login`), Wishlist with live count badge, centered **Search Modal** (with Popular Collections + live `/api/products?q=` results), and Shopping Bag drawer trigger.
- *(Automatically hidden on `/admin` routes.)*

### 2.2 Homepage (`src/app/page.tsx` & `src/components/HomeClient.tsx`)
- **Dynamic Hero Banner:** Eyebrow, headline, CTA buttons, and hero image controlled via `SiteMedia`.
- **Shop by Categories:** 6-column category grid linking to `/collections/[slug]`.
- **Feature Products & Trending Carousels:** Interactive category tabs (`Living Room`, `Floral`, `Modern`) and carousel controls.
- **3-Column Promo Banners:** Featured collection cards with admin-configurable destination categories.
- **Limited-Time Offer Split:** Countdown timer and offer banner controlled via `SiteMedia`.
- **Testimonials & Journal:** Customer reviews and latest blog articles from `BlogPostModel`.

### 2.3 Footer (`src/components/Footer.tsx`)
- Dynamic brand bio, support phone/email, social links, and copyright synced from `/api/media` (`SiteMedia.footer`).
- Newsletter subscription form (`POST /api/newsletter`).
- SVG payment badges (`VISA`, `Mastercard`, `UPI`, `RuPay`, `Apple Pay`).

---

## 3. Product Catalog, Search & Detail Experience

### 3.1 Collection & Filtering (`src/app/collections/[[...slug]]/page.tsx` & `src/components/CollectionClient.tsx`)
- **Multi-Facet Filtering:** Search keyword, category, color swatch, carpet size, material, weave, room, availability, and price range.
- **Sorting & Layout:** Alphabetical (A–Z / Z–A), price (low–high / high–low), 2/3/4-column grid or list view, and pagination.

### 3.2 Product Card & Quick View (`src/components/ProductCard.tsx` & `src/components/QuickViewModal.tsx`)
- **Product Card:** Room-view + hover flat-lay image swap, discount badge, wishlist heart toggle, quick-view modal trigger, and `ADD TO CART` / `SELECT OPTIONS`.
- **Quick View Modal:** Size variant selector, color selector, quantity stepper, and 1-click add to cart.

### 3.3 Product Detail Page (`src/app/products/[slug]/page.tsx` & `src/components/ProductDetailClient.tsx`)
- **Multi-Angle Gallery:** Room View, Flat-Lay, Macro Weave, and full-screen zoom modal.
- **Variants & Upsells:** Size variants (`5×7 ft`, `6×9 ft`, `8×10 ft`, `9×12 ft`, `Runner`), color selector, 1-click **Non-Slip Rug Pad** upsell, and **12×12" Texture Swatch** ordering.
- **Custom Size Calculator:** Calculates area & estimated price and submits to `POST /api/custom-size`.
- **Sticky Add-to-Cart Bar:** Appears on scroll for quick checkout.

---

## 4. Shopping Bag, Wishlist & Multi-Step Checkout

### 4.1 Persistent State (`src/context/StoreContext.tsx`)
- Persists `cart`, `wishlist`, `currency`, and `language` in `localStorage`.
- Formats all prices using the active currency's symbol and `rateFromUsd`.
- Syncs `wishlist` with MongoDB (`UserModel`) when a customer is signed in.

### 4.2 Cart Drawer & Checkout (`src/components/CartDrawer.tsx` & `src/app/cart/page.tsx`)
- **Slide-Over Cart Drawer:** Quantity steppers, rug pad toggle, delivery note, and checkout links.
- **2-Step Checkout (`/cart`):**
  1. **Shipping Details:** Auto-prefills name, email, phone, and default saved address for logged-in customers.
  2. **Payment & Promo:** Choose **Cash on Delivery (COD)**, **UPI**, or **Card**, and apply promo codes (`WELCOME10` for 10% off, `LOOM500` for ₹500 off).
- **Server-Side Verification (`POST /api/orders`):** Re-verifies product existence, stock, variant/rug-pad/swatch prices, promo discounts, and COD fee strictly on the server.

---

## 5. Customer Authentication & Account Portal

- **Auth Pages:** `/login` ([login/page.tsx](file:///c:/Software/Looms/src/app/login/page.tsx)) and `/signup` ([signup/page.tsx](file:///c:/Software/Looms/src/app/signup/page.tsx)).
- **Security (`src/lib/customerAuth.ts`):** `scrypt` salted password hashing and HMAC-SHA256 signed HTTP-only `carpet_haven_customer` cookie.
- **Account Portal (`/account`):**
  - **Overview:** Order count, saved addresses count, phone, quick shop link.
  - **Orders:** Full order history with itemized breakdown, payment method, and live status (`confirmed`, `weaving`, `shipped`, `delivered`, `cancelled`).
  - **Addresses:** Add and delete saved shipping addresses.
  - **Profile:** Update name and phone number.

---

## 6. Admin Control Center (`/admin`)

Protected by HMAC-SHA256 signed `bhadohi_admin_session` cookie (`src/lib/adminAuth.ts`) and rate-limited login (`POST /api/admin/auth`). Uses a modular sidebar (`AdminSidebar.tsx`), sticky header (`AdminHeader.tsx`), and in-place `?tab=` URL routing:

1. **Product Catalog (`/admin?tab=products`):**
   - KPI cards (Total Carpets, In Stock, Out of Stock, Avg Base Price).
   - **+ Add Carpet** slide-over drawer with Cloudinary image uploads.
   - Inline price & stock toggle, **Edit Product Details** modal (`ProductEditorModal.tsx` with colors, sizes, image previews, MRP discount %), and delete.
2. **Customer Orders (`/admin?tab=orders`):**
   - KPI cards (Total Orders, Action Needed, In Transit, Gross Sales).
   - Search by order ID/customer/phone, status filter, inline status dropdown, and `Print` shipping slip.
3. **Categories & Tags (`/admin?tab=taxonomy`):**
   - `CATEGORIES` sub-tab: Add main category, `ON NAVBAR` / `HIDDEN` toggle, edit modal, delete.
   - `BADGES & TAGS` sub-tab: Add and delete product tags.
4. **Customers (`/admin?tab=customers`):**
   - View registered customer accounts, phone, saved address count, and join date.
5. **Homepage Media CMS (`/admin?tab=media`):**
   - **Sync All Images to Cloudinary** button (`POST /api/seed`).
   - Edit Hero Banner, Limited Time Offer, 3-Column Promo Banners (with live image previews & Destination Category dropdown), and Footer Content & Contact.
6. **Blogs & Articles (`/admin?tab=blogs`):**
   - Publish new articles with Cloudinary cover image upload, edit existing articles, and delete.
7. **Languages & Currencies (`/admin?tab=settings`):**
   - Add and delete storefront languages and currencies with custom symbols and USD conversion rates.

---

## 7. Key End-to-End Workflows

1. **Customer Shopping & Checkout:**
   `Browse / Search → Product Detail (Select Size/Color/Rug Pad) → Add to Cart → /cart (Details → Payment & Promo) → POST /api/orders (Server Price Verification) → Order Confirmed`
2. **Customer Account & Wishlist Sync:**
   `Sign Up / Sign In (/login) → Wishlist Heart Toggle (Syncs to MongoDB UserModel) → Place Order (Linked via userId) → Track in /account`
3. **Admin Merchandising & CMS:**
   `Admin Login (/admin) → Add/Edit Carpet + Upload to Cloudinary → Edit Homepage CMS / Footer / Categories → Live Storefront Updates Immediately`

---

## 8. Page, Model & API Directory

### Storefront & Customer Pages (`src/app/`)
- `/` — Homepage
- `/collections/[[...slug]]` — Category & All Products Catalog
- `/products/[slug]` — Product Detail Page
- `/cart` — Shopping Bag & 2-Step Checkout
- `/blogs/news` & `/blogs/news/[slug]` — Journal List & Article Detail
- `/login`, `/signup`, `/account` — Customer Auth & Account Portal
- `/pages/wishlist`, `/pages/about-us`, `/pages/contact`, `/pages/faqs`, `/pages/shipping`, `/pages/returns`, `/pages/size-guide`, `/pages/privacy`, `/pages/terms`

### Database Models (`src/models/`)
- `Product.ts`, `Category.ts`, `Order.ts`, `User.ts`, `BlogPost.ts`, `CustomSize.ts`, `Contact.ts`, `Newsletter.ts`, `StoreSettings.ts`, `SiteMedia.ts`

### API Endpoints (`src/app/api/`)
- **Storefront:** `/api/products`, `/api/categories`, `/api/orders`, `/api/custom-size`, `/api/contact`, `/api/newsletter`, `/api/settings`, `/api/media`, `/api/health`
- **Customer Auth:** `/api/auth/signup`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`
- **Admin:** `/api/admin/auth`, `/api/admin/products`, `/api/admin/products/[id]`, `/api/admin/categories`, `/api/admin/blogs`, `/api/admin/customers`, `/api/upload`, `/api/seed`
