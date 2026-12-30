# GearShare — Frontend Client

GearShare is a community buy-and-sell marketplace for dependable second-hand equipment such as cameras, construction tools, generators, agricultural machinery, and event gear. This repository directory contains the **Next.js frontend client**, which delivers the public marketplace and the role-based Customer, Owner, and Admin workspaces.

The frontend solves the trust problem in peer-to-peer equipment trading: listings are moderated by admins before going live, owners are verified before they can sell, payments are handled through Stripe Checkout with server-side verification, order fulfillment follows a controlled status workflow, and only buyers with delivered orders can leave reviews. A Gemini-powered shopping assistant helps visitors discover real listings from the live catalog.

**Main workflow:** a buyer creates an account, browses and filters approved listings, places an order with shipping details, completes Stripe Checkout, tracks the order through confirmation and shipping, confirms delivery only after the owner ships it, and then leaves a verified review. Owners apply for verification, publish listings for approval, and manage incoming sales. Admins moderate users, owners, applications, categories, listings, orders, payments, and reviews.

---

## Table of Contents

- [Live Website](#live-website)
- [Key Features](#key-features)
- [User Roles and Permissions](#user-roles-and-permissions)
- [Test Credentials](#test-credentials)
- [Technology Stack](#technology-stack)
- [NPM Packages Used](#npm-packages-used)
- [Installation and Local Setup](#installation-and-local-setup)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Authentication and Application Workflow](#authentication-and-application-workflow)
- [Responsive Design and UI](#responsive-design-and-ui)
- [Deployment](#deployment)
- [Additional Information](#additional-information)

---

## Live Website

- **Deployed frontend:** <https://gearshare-client.vercel.app/>

The production frontend depends on the deployed GearShare Express API (`NEXT_PUBLIC_API_URL`) and the Next.js server-side routes in this client for authentication, uploads, and AI chat. The production backend URL and production environment values are not stored in this repository.

---

## Key Features

### Public Marketplace

- **Home page:** hero section, featured approved listings, popular categories, testimonials from recent reviews, marketplace workflow steps, and calls to action for browsing and selling.
- **Catalog (`/listings`):**
  - Keyword search across listing title, description, and brand.
  - Filters for category, condition (`new`, `like-new`, `used`, `refurbished`), location, minimum price, and maximum price.
  - Sorting by newest, price low-to-high, price high-to-low, and popularity (views).
  - URL-synchronized filters and pagination (12 listings per page), plus filter reset and empty states.
  - Wishlist toggle on listing cards for signed-in users.
- **Listing details (`/listings/[id]`):** multi-image gallery, description, condition/category/status/views metadata, seller information, verified buyer reviews, wishlist toggle, and a **Buy Now** checkout dialog collecting shipping address (required), contact number, and notes.
- **Discovery and marketing pages:** `/categories`, `/about`, `/contact`, `/become-owner`, and `/terms`. The legacy `/equipment` route redirects to `/listings`.
- **Contact form:** client-side validation and confirmation feedback on `/contact`; it does not send email from the frontend.

### Authentication and Account Management

- Email and password registration and login through **BetterAuth**.
- Optional **Google sign-in** when `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are configured on the server.
- Registration supports choosing a **Customer** or **Owner** account; owner accounts start with `ownerStatus: "pending"` until approved by an admin.
- Client-side registration validation for password strength (minimum 6 characters, uppercase and lowercase letters) and optional ImgBB profile photo upload.
- Automatic session refresh after login, registration, and logout so the header and dashboard stay in sync.
- Guest-only guards on `/login` and `/register`, authenticated guards on `/dashboard/*` and `/payment/*`, and safe `next` redirect handling to prevent open redirects.
- **Profile settings (`/dashboard/profile`):** update name, profile photo (uploaded to ImgBB), phone, and address; owners can also update business name and business description. Email is read-only because it is managed by BetterAuth.

### Customer Features

- **Customer dashboard overview:** total orders, delivered orders, wishlist count, reviews written, total spent, recent orders, and recent reviews.
- **My Orders (`/dashboard/customer/orders`):**
  - View order history, payment/order status, and order totals.
  - Pay for unpaid orders or retry payment.
  - Cancel pending orders.
  - Confirm delivery **only after the owner marks the order as shipped**.
  - Leave a 1–5 star verified review after delivery.
- **Order details (`/dashboard/customer/orders/[id]`):** order timeline (placed, confirmed & paid, shipped by owner, delivered), listing and shipping details, owner information, delivery confirmation, review display, and printable HTML receipt download for paid orders.
- **My Reviews (`/dashboard/customer/reviews`):** list of reviews submitted by the signed-in buyer.
- **Wishlist (`/dashboard/customer/wishlist`):** saved listings with remove actions.
- **Become an Owner (`/dashboard/become-owner`):** submit business name, description, and an ImgBB-hosted NID/verification document; view application history and status.
- Owners can also reuse the buyer order views through **My Purchases** (`/dashboard/owner/purchases`).

### Owner Features

- **Owner overview (`/dashboard/owner`):** metrics for total/active/pending/sold listings, orders received, delivered orders, sales revenue, pending shipments, and seller rating, plus a monthly earnings chart powered by Recharts.
- **Approval gate:** pending or unapproved owners see a verification status screen instead of seller tools; admins and approved owners can access listing creation.
- **Listing management (`/dashboard/owner/listings`):**
  - Create listings with title, description, category, price in BDT, condition, location, and up to 6 images uploaded through the ImgBB proxy.
  - New listings start as `pending` and require admin approval before appearing publicly.
  - Edit listing details and images; view status, views, and sales metrics.
  - Delete listings with confirmation; listings with historical orders are archived by the backend to preserve order records.
- **My Sales (`/dashboard/owner/sales`):** view incoming orders with buyer details, shipping address, payment/order status, and update status through the allowed workflow: confirm pending orders, mark confirmed orders as shipped, mark shipped orders as delivered, or cancel eligible orders.
- **My Purchases (`/dashboard/owner/purchases`):** buyer-side order list and actions for owner accounts.

### Admin Features

- **Admin overview (`/dashboard/admin`):** platform metrics for users, owners, listings, orders, revenue, and reviews; Recharts bar charts for monthly orders, listings, revenue, and owner approval trends; plus listing status distribution and popular categories panels.
- **Users (`/dashboard/admin/users`):** search accounts, view user detail modal, change roles via the `customer` / `owner` / `admin` selector, promote customers to approved owner, and ban/unban accounts.
- **Owners (`/dashboard/admin/owners`):** filter owners by status, review owner/profile details and metrics, and suspend/restore owner access.
- **Owner applications (`/dashboard/admin/applications`):** review submitted business details and verification documents, approve or reject with an optional reason.
- **Categories (`/dashboard/admin/categories`):** create, edit, activate/deactivate, and delete marketplace categories.
- **Listings (`/dashboard/admin/listings`):** filter by status, search, sort, approve or reject pending listings, toggle featured status, and remove listings.
- **Orders (`/dashboard/admin/orders`):** search and filter orders by status/payment status/date, inspect order details, and update order/payment status including refunds.
- **Transactions (`/dashboard/admin/payments`):** view the Stripe payment ledger with customer and owner context.
- **Reviews (`/dashboard/admin/reviews`):** browse all reviews and delete inappropriate reviews.

### Payments and Order Workflow

- Stripe Checkout sessions are created through the backend API; the frontend never computes authoritative prices or verifies payments itself.
- **Payment page (`/payment/[orderId]`):** displays order/payment summary, starts or retries Stripe Checkout, synchronizes pending payment status with `GET /api/payments/status/:orderId`, and handles canceled checkout returns without losing the order.
- **Success page (`/success`):** verifies the returned Stripe Checkout session through `POST /api/payments/verify` with bounded polling (initial check plus up to 4 follow-up checks, 2.5 seconds apart) and shows paid, pending, expired, or error states.
- Order timeline dates are populated from `paidAt`, `shippedAt`, and `deliveredAt`; buyers cannot mark an order delivered until it has been shipped by the owner.
- Supported order statuses: `pending`, `confirmed`, `shipped`, `delivered`, `cancelled`, `refunded`. Payment statuses: `unpaid`, `paid`, `failed`, `refunded`.

### Notifications, Uploads, and AI Assistant

- **Notifications bell:** shows unread count, loads recent notifications, supports mark-as-read, mark-all-read, and deep links from notification messages.
- **Image uploads:** reusable `ImageUploader` posts files to the Next.js `/api/upload` route, which validates JPG/PNG/WebP/GIF files up to 7 MB and uploads to ImgBB using a server-side key.
- **GearShare Assistant:** floating chat widget calling `/api/chat`, powered by Google Gemini with live approved-listing context fetched from the backend AI context endpoint. It answers in English or Bangla based on the user's message and can optionally require authentication via `CHATBOT_REQUIRE_AUTH=true`.

### Forms, Validation, and User Feedback

- Native HTML constraints plus custom checks for passwords, image files, required shipping address, listing images, and owner application documents.
- Toast notifications for success and error states across authentication, checkout, listings, orders, reviews, profile updates, admin actions, and uploads.
- Confirmation dialogs for destructive and status-changing actions such as canceling orders, deleting listings/categories/reviews, rejecting applications, and processing refunds.
- Loading skeletons, empty states, disabled/busy button states, and normalized API error messages.

---

## User Roles and Permissions

Role names are defined in `src/lib/types.ts` as `customer | owner | admin`; owner verification is tracked separately with `ownerStatus` values `none | pending | approved | rejected`.

| Role | Permissions and Available Features |
|---|---|
| **Customer** | Register/login as a buyer; browse, search, filter, and sort approved listings; save wishlist items; place orders with shipping details; pay via Stripe Checkout; view order history/timeline and download paid receipts; cancel pending orders; confirm delivery once shipped; submit one review per delivered order; manage profile; apply to become an owner. Dashboard routes under `/dashboard/customer/*`, `/dashboard/become-owner`, and `/dashboard/profile`. |
| **Owner** | All buyer capabilities, plus owner workspace. Newly registered owners start as `pending` and cannot create listings or perform seller actions until an admin approves them. Approved owners can create/edit/delete their own listings with ImgBB image uploads, view owner analytics, view incoming sales, and transition orders through `pending → confirmed → shipped → delivered` or cancel eligible orders. Admin role also bypasses the owner approval gate. Routes under `/dashboard/owner/*`; `/dashboard/owner` shows a pending status screen until approved. |
| **Admin** | Full platform moderation: analytics overview; user search/role changes/ban-unban; owner management; owner application approval/rejection; category CRUD; listing approval, rejection, featuring, removal, and search/filter/sort; order search/filter/detail/status and refund handling; payment ledger viewing; review moderation/deletion. Routes under `/dashboard/admin/*`. |

Role checks are enforced on the backend REST API as well; UI hiding and route checks are convenience layers, not the sole security boundary.

---

## Test Credentials

The backend includes a **development-only seed script** (`gearshare-server/src/scripts/seed.dev.js`) that creates three default test accounts through BetterAuth. Start the frontend development server first, then run `npm run seed` in `gearshare-server`.

| Role | Email | Password |
|---|---|---|
| Customer | `customer@gearshare.dev` | `Customer@1234` |
| Owner (approved) | `owner@gearshare.dev` | `Owner@1234` |
| Admin | `admin@gearshare.dev` | `Admin@1234` |

> These credentials were verified against `gearshare-server/src/scripts/seed.dev.js`. They are local development seed defaults only, can be overridden with `SEED_*` environment variables in the backend, and have not been verified against the deployed production site. No production credentials are stored in the frontend repository.

---

## Technology Stack

- **Framework:** Next.js `16.5.1` (App Router, server and client components, route handlers, proxy/middleware file `proxy.ts`)
- **Language:** TypeScript `^5` with strict typing and shared domain types in `src/lib/types.ts`
- **UI runtime:** React `19.3.1` and React DOM `19.3.1` with React Compiler enabled in `next.config.ts`
- **Styling:** Tailwind CSS v4 (`tailwindcss 4.3.3`, `@tailwindcss/turbopack 4.3.3`, `tw-animate-css`) with custom GearShare design tokens in `app/globals.css`
- **Component system:** shadcn-style primitives and `@base-ui/react` components under `src/components/ui`
- **Authentication:** BetterAuth with the MongoDB adapter, JWT plugin, Next.js cookie helper, and client React/JWT plugins
- **Database access in client:** MongoDB driver used by BetterAuth in Next.js route handlers/server code
- **Payments:** Stripe Checkout (session creation and verification handled by the backend API; `stripe` and `@stripe/stripe-js` installed in the client)
- **AI:** `@google/genai` (Gemini) for the GearShare Assistant route and chat widget
- **Data visualization:** Recharts for dashboard analytics charts
- **Animation and icons:** Framer Motion and Lucide React
- **Utilities:** `date-fns`, `class-variance-authority`, `cn`, `cmdk`, `react-day-picker`, `react-resizable-panels`, `shiki`
- **Tooling:** ESLint 10 with `eslint-config-next`, Prettier, TypeScript, Turbopack CSS rule

---

## NPM Packages Used

### Dependencies

| Package | Version | Purpose |
|---|---|---|
| `next` | `^16.5.1` | App Router framework, server/client rendering, route handlers |
| `react` | `19.3.1` | UI component runtime |
| `react-dom` | `19.3.1` | DOM renderer for React |
| `better-auth` | `^1.7.30` | Authentication client/server framework |
| `@better-auth/mongo-adapter` | `^1.7.30` | MongoDB storage adapter for BetterAuth |
| `mongodb` | `^7.10.0` | Native MongoDB driver used by BetterAuth configuration |
| `@vercel/functions` | `^4.0.9` | `attachDatabasePool` used when running on Vercel (`src/lib/auth.ts`) |
| `@google/genai` | `^3.12.0` | Gemini API client for the AI shopping assistant |
| `@stripe/stripe-js` | `^10.5.0` | Stripe browser library included in dependencies |
| `stripe` | `^23.3.0` | Server-only Stripe SDK helper (`src/lib/stripe.ts`); active checkout calls go through the backend API |
| `@base-ui/react` | `^1.9.0` | Headless UI primitives used by UI components |
| `@shadcn/react` | `^0.3.1` | shadcn React utilities/components |
| `shadcn` | `^4.24.1` | shadcn component/design-system tooling |
| `class-variance-authority` | `^0.7.1` | Variant-based class composition for UI components |
| `cn` | `^0.5.2` | Class name merging helper |
| `tw-animate-css` | `^1.4.0` | Tailwind animation utility CSS |
| `framer-motion` | `^12.43.0` | Motion and animation primitives |
| `lucide-react` | `^1.89.0` | Icon library |
| `recharts` | `^3.8.0` | Charts and dashboard analytics visualizations |
| `date-fns` | `^4.4.0` | Date formatting/manipulation utilities |
| `cmdk` | `^1.1.1` | Command menu primitive used by UI components |
| `input-otp` | `^1.5.0` | OTP input primitive in `src/components/ui` |
| `react-day-picker` | `^10.0.2` | Calendar date-picker primitive |
| `react-resizable-panels` | `^4.27.2` | Resizable panel UI primitives |
| `shiki` | `^4.6.1` | Syntax highlighting utilities for code-block UI |

### Dev Dependencies

| Package | Version | Purpose |
|---|---|---|
| `typescript` | `^5` | Type checking and TypeScript compilation |
| `@types/node` | `^20` | Node.js TypeScript types |
| `@types/react` | `^19` | React TypeScript types |
| `@types/react-dom` | `^19` | React DOM TypeScript types |
| `tailwindcss` | `4.3.3` | Tailwind CSS engine |
| `@tailwindcss/turbopack` | `4.3.3` | Tailwind CSS loader configured for Turbopack in `next.config.ts` |
| `babel-plugin-react-compiler` | `1.0.0` | React Compiler Babel plugin support |
| `eslint` | `^10` | Linting |
| `eslint-config-next` | `16.5.1` | Next.js ESLint rules |
| `prettier` | `^3.6.2` | Code formatting |

---

## Installation and Local Setup

### Prerequisites

- Node.js 20.9 or newer (Next.js 16 requirement; Node 20 LTS or newer recommended)
- npm (lockfile is `package-lock.json`)
- A running **GearShare backend API** (`gearshare-server`) with MongoDB access
- Optional service keys for full functionality:
  - Stripe test keys configured in the backend for checkout and payment verification
  - ImgBB API key in the frontend environment for image uploads
  - Gemini API key in the frontend environment for the AI Assistant
  - Google OAuth credentials in the frontend environment if enabling Google sign-in

### 1. Clone the repository

No public repository URL is recorded in the project files. Use your repository's clone URL:

```bash
git clone <repository-url>
cd <repository-root>/gearshare-client
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example file and create your own local environment file. Next.js loads `.env.local` automatically. Never commit real secrets.

```bash
cp .env.example .env.local
```

Set the values for your local backend and services (see [Environment Variables](#environment-variables)). At minimum, configure `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_URL`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, and `MONGODB_URI`; `DB_NAME` defaults to `gearshare`. The default local backend URL expected by the client is `http://localhost:9000`.

> On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`.

### 4. Start the backend API (separate terminal)

Start `gearshare-server` on port `9000` (or the port matching `NEXT_PUBLIC_API_URL`) with its own `.env` configured against the same MongoDB database as the frontend:

```bash
cd ../gearshare-server
npm install
npm run dev
```

### 5. Start the frontend development server (separate terminal)

```bash
npm run dev
```

Open <http://localhost:3000> in your browser. Roles are resolved from the backend after sign-in, and protected routes require authentication.

### 6. Seed local demo accounts (optional, separate terminal)

The backend seed script registers demo accounts by calling the frontend BetterAuth API, so start the frontend dev server first and keep it running while seeding. From the repository root, in another terminal:

```bash
cd gearshare-server
npm run seed
```

The seed command also ensures default categories and indexes exist. It refuses to run when `NODE_ENV=production` unless `ALLOW_DEV_SEED=true` is set.

---

## Environment Variables

Create a local `.env.local` file in `gearshare-client/` based on `.env.example`. The following table reflects variables referenced by the current client code or listed in the example template.

| Variable | Purpose | Required |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Public frontend origin used as the client base URL for BetterAuth and as the checkout fallback origin; trusted by the auth server. In the browser client it falls back to `window.location.origin`, and server code falls back to `BETTER_AUTH_URL` or `http://localhost:3000`. | Recommended; required for deployment |
| `NEXT_PUBLIC_API_URL` | Public base URL of the Express backend API, read by the browser API client and Next.js server routes. Defaults to `http://localhost:9000`. | Recommended; required for deployment |
| `BETTER_AUTH_URL` | BetterAuth server base URL, normally the frontend URL; used for auth endpoints, trusted origins, and the checkout fallback origin. Falls back to `NEXT_PUBLIC_APP_URL` or `http://localhost:3000`. | Recommended; required for deployment |
| `BETTER_AUTH_SECRET` | Secret used by BetterAuth to sign/encrypt auth data. Use a long random value and never expose it to the browser. | Yes |
| `MONGODB_URI` | MongoDB connection string used by the BetterAuth MongoDB adapter in Next.js server code. The app throws at startup if it is missing. | Yes |
| `DB_NAME` | MongoDB database name used by the BetterAuth adapter. Defaults to `gearshare`. | No (default `gearshare`) |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID; Google sign-in is enabled only when both Google variables are set. | No (optional social login) |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret paired with `GOOGLE_CLIENT_ID`. | No (optional social login) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Included in `.env.example` as a Stripe publishable key placeholder. The current client checkout flow redirects to server-created Stripe Checkout URLs, and this variable is not read by client source code. | No (not read by current client code) |
| `STRIPE_SECRET_KEY` | Read by the server-only helper `src/lib/stripe.ts`; the active checkout flow is implemented through the Express backend, so this key is only needed if that helper is used. Keep it server-side. | No (only if `src/lib/stripe.ts` is used) |
| `GEMINI_API_KEY` | Server-only Gemini API key used by `/api/chat` for the GearShare Assistant. | No for core app; Yes for AI Assistant |
| `GEMINI_MODEL` | Gemini model name used by `/api/chat`. | No (default `gemini-2.5-flash`) |
| `CHATBOT_REQUIRE_AUTH` | Set to `"true"` to require a signed-in BetterAuth session for `/api/chat`; any other value leaves the assistant public. | No (default `false`) |
| `IMGBB_API_KEY` | Server-only ImgBB key used by `/api/upload` for listing images, profile photos, and owner verification documents. Uploads return `503` if missing. | No for core browsing; Yes for image uploads |

> Keep all non-`NEXT_PUBLIC_` values server-side. Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser. Use placeholder values locally; never commit real credentials or production secrets.

---

## Available Scripts

All scripts below are defined in `gearshare-client/package.json`.

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Next.js development server (default `http://localhost:3000`) |
| `npm run build` | Create a production Next.js build |
| `npm run start` | Start the production Next.js server after building |
| `npm run lint` | Run ESLint across the frontend project |

Useful checks not defined as npm scripts:

```bash
npx tsc --noEmit   # TypeScript type check
```

---

## Project Structure

```text
gearshare-client/
├── app/
│   ├── api/
│   │   ├── auth/[...all]/route.ts      # BetterAuth Next.js route handler
│   │   ├── chat/route.ts               # Gemini chat endpoint + live context grounding
│   │   ├── checkout_sessions/route.ts  # Authenticated proxy to backend checkout session API
│   │   └── upload/route.ts             # Server-side ImgBB upload with validation
│   ├── dashboard/
│   │   ├── admin/                      # Admin overview, users, owners, applications,
│   │   │                               # categories, listings, orders, payments, reviews
│   │   ├── customer/                   # Customer overview, orders, order details,
│   │   │                               # reviews, wishlist
│   │   ├── owner/                      # Owner overview, listings/create/edit,
│   │   │                               # sales, purchases; legacy redirects
│   │   ├── become-owner/               # Owner application dashboard
│   │   ├── profile/                    # Profile settings dashboard
│   │   ├── layout.tsx                  # Wraps dashboard pages in DashboardShell
│   │   └── page.tsx                    # Role-aware dashboard landing
│   ├── listings/                       # Public catalog + /listings/[id]
│   ├── login/, register/               # Auth pages and guest-only layouts
│   ├── payment/[orderId]/              # Stripe checkout entry + payment status sync
│   ├── success/                        # Payment verification/return page
│   ├── categories/, about/, contact/,
│   │   become-owner/, terms/           # Public informational pages
│   ├── equipment/                      # Legacy redirect to /listings
│   ├── globals.css                     # Tailwind import and GearShare design styles
│   ├── layout.tsx                      # Root layout: header, footer, toast provider, chatbot
│   └── page.tsx                        # Home page entry
├── src/
│   ├── components/
│   │   ├── auth/                       # AuthCard, GuestRouteGuard
│   │   ├── chatbot/                    # Floating GearShare Assistant widget
│   │   ├── dashboard/                  # Shell, role views, shared tables/dialogs
│   │   ├── home/                       # Landing page sections and live data
│   │   ├── layout/                     # SiteHeader, SiteFooter, NotificationsBell, toast provider
│   │   ├── listings/                   # ListingCard
│   │   └── ui/                         # Reusable UI primitives (buttons, dialogs, etc.)
│   ├── hooks/                          # Custom hooks (mobile detection, syntax highlighting)
│   └── lib/
│       ├── api.ts                      # Authenticated fetch wrapper, API errors, formatters
│       ├── auth.ts                     # BetterAuth server configuration
│       ├── auth-client.ts              # BetterAuth React client + JWT plugin
│       ├── auth-guard.ts               # Server-side guest route guard
│       ├── auth-redirect.ts            # Safe redirect helper for post-login next paths
│       ├── upload.ts                   # Browser upload helper -> /api/upload
│       ├── stripe.ts                   # Server-only Stripe SDK helper
│       ├── toast.ts                    # Toast event/store helpers
│       ├── types.ts                    # Shared domain TypeScript interfaces
│       └── ai/website-context.ts       # Grounding context for the AI assistant
├── proxy.ts                            # Route protection for guest and protected pages
├── next.config.ts                      # Image remote patterns, React Compiler, Turbopack CSS
├── eslint.config.mjs                   # ESLint configuration
├── tsconfig.json                       # TypeScript configuration and path alias (@/*)
├── package.json / package-lock.json
├── .env.example                        # Environment variable template
└── README.md
```

Key directories:

- **`app/`** — App Router pages, layouts, and Next.js route handlers. Public marketplace pages live alongside protected dashboard routes.
- **`src/components/`** — Feature-oriented UI components. Dashboard views are grouped by role, while `ui/` contains reusable building blocks.
- **`src/lib/`** — API/auth configuration, typed helpers, formatting utilities, and shared domain types.
- **`src/hooks/`** — Small reusable client hooks.
- **`proxy.ts`** — Next.js proxy/middleware-style guard using BetterAuth session cookies and verified sessions for `/login`, `/register`, `/dashboard/*`, and `/payment/*`.

---

## Authentication and Application Workflow

### Authentication Flow

1. **BetterAuth configuration (`src/lib/auth.ts`)** connects to MongoDB through `@better-auth/mongo-adapter` and enables:
   - Email/password auth with a minimum password length of 6 and no email verification requirement.
   - Optional Google OAuth when Google credentials exist.
   - JWT plugin with `id`, `email`, `role`, and `ownerStatus` payload fields.
   - `nextCookies()` plugin for Next.js cookie handling.
   - Database hooks that restrict self-registration roles to `customer` or `owner` and set `ownerStatus` to `pending` for new owners.
2. **Client auth (`src/lib/auth-client.ts`)** creates the BetterAuth React client with inferred additional fields and the JWT client plugin. `useSession()` provides reactive session state across the header, dashboard shell, payment page, and protected views.
3. **Route protection:**
   - `proxy.ts` redirects unauthenticated visitors from `/dashboard/*` and `/payment/*` to `/login?next=...`.
   - Guest-only `/login` and `/register` verify the session server-side and redirect authenticated users to a safe destination (default `/dashboard`).
   - `app/login/layout.tsx` and `app/register/layout.tsx` use the server guard `redirectAuthenticatedUsers()`, and `GuestRouteGuard` handles client-side transitions.
   - `DashboardShell` fetches live `role` and `ownerStatus` from `GET /api/auth/me` before rendering sidebar navigation and role-specific views.
4. **API authorization:** `apiFetch()` obtains a JWT from `authClient.token()`, sends it as `Authorization: Bearer <token>`, and calls the Express API. The backend independently verifies the JWT against BetterAuth's JWKS endpoint and enforces role permissions.

### Route Map

| Area | Routes |
|---|---|
| Public marketplace | `/`, `/listings`, `/listings/[id]`, `/categories`, `/about`, `/contact`, `/become-owner`, `/terms` |
| Auth | `/login`, `/register`, `/api/auth/[...all]` |
| Payment | `/payment/[orderId]`, `/success` |
| Customer dashboard | `/dashboard`, `/dashboard/customer`, `/dashboard/customer/orders`, `/dashboard/customer/orders/[id]`, `/dashboard/customer/reviews`, `/dashboard/customer/wishlist`, `/dashboard/become-owner`, `/dashboard/profile` |
| Owner dashboard | `/dashboard/owner`, `/dashboard/owner/listings`, `/dashboard/owner/listings/create`, `/dashboard/owner/listings/[id]/edit`, `/dashboard/owner/sales`, `/dashboard/owner/purchases` (plus legacy redirects `/dashboard/owner/add-listing` → create and `/dashboard/owner/orders` → sales) |
| Admin dashboard | `/dashboard/admin`, `/dashboard/admin/users`, `/dashboard/admin/owners`, `/dashboard/admin/applications`, `/dashboard/admin/categories`, `/dashboard/admin/listings`, `/dashboard/admin/orders`, `/dashboard/admin/payments`, `/dashboard/admin/reviews` |
| Next.js internal API | `/api/auth/[...all]`, `/api/chat`, `/api/upload`, `/api/checkout_sessions` |

### Backend Integration Highlights

- Public reads such as categories, listings, featured listings, and recent reviews call the Express API with `authenticated: false`.
- `apiFetch()` disables caching (`cache: "no-store"`) for fresh account and marketplace data.
- Order creation from a listing detail calls `POST /api/orders`, then redirects to `/payment/[orderId]` for Stripe Checkout.
- Profile and listing images upload to `/api/upload` on the Next.js server, which forwards them to ImgBB without exposing the API key to the browser.
- `/api/chat` fetches matching approved listings from the backend AI context endpoint before asking Gemini for a response, keeping recommendations grounded in live inventory.

---

## Responsive Design and UI

- **Design language:** GearShare uses a forest/olive/lime/paper/sand color system, bold heading typography, rounded cards, pill buttons, subtle borders, and responsive grid layouts defined through Tailwind CSS v4 and custom utilities in `app/globals.css`.
- **Header:** sticky top navigation with desktop links, search field, notification bell, account dropdown, and a mobile menu drawer for smaller screens.
- **Public pages:** responsive hero sections, multi-column card grids collapsing to single columns, horizontal scroll for image galleries, and stacked checkout forms on mobile.
- **Dashboards:** desktop sidebar navigation with sticky, independently scrollable sidebar behavior; on tablet/mobile the sidebar becomes a compact top bar with horizontally scrollable navigation, while the dashboard content uses responsive padding and tables scroll horizontally inside their card containers.
- **Motion and accessibility:** Framer Motion entrance animations, reduced-motion support via CSS media query, semantic labels/aria attributes on interactive controls, focus-friendly form styles, and skeleton loading states.
- **Screenshots:** no project screenshot assets are currently stored in this client directory; the deployed application is available at the live URL above.

---

## Deployment

- The deployed frontend is hosted on **Vercel** at <https://gearshare-client.vercel.app/>. The codebase includes Vercel-aware server code (`process.env.VERCEL` and MongoDB pool attachment in `src/lib/auth.ts`) and has no custom `vercel.json`, so Vercel can use the standard Next.js build settings.
- **Build command:** `npm run build`
- **Start command (local/VPS alternatively):** `npm run start`
- **Requirements for deployment:**
  - Configure all required environment variables in the hosting provider's project settings (never commit them).
  - Set `NEXT_PUBLIC_API_URL` to the deployed Express API URL and ensure the API allows the deployed frontend origin via its `CLIENT_URL`.
  - Set `NEXT_PUBLIC_APP_URL` and `BETTER_AUTH_URL` to the deployed frontend origin so BetterAuth cookies, redirects, JWTs, and trusted origins align with the backend's JWT verification.
  - Configure `MONGODB_URI` and `DB_NAME` for the BetterAuth server route.
  - Configure `IMGBB_API_KEY` for image uploads and `GEMINI_API_KEY` for the AI Assistant if those features should be enabled.
  - Verify Stripe checkout return URLs point to the deployed frontend domain and that backend Stripe keys are configured.
- `next.config.ts` enables remote images from HTTPS hostnames (`hostname: "**"`), React Compiler, and Tailwind's Turbopack CSS loader. No deployment-specific environment values are stored in the repository.

---

## Additional Information

- **Related project documentation (repository root):**
  - [API Reference](../API_REFERENCE.md)
  - [Architecture](../ARCHITECTURE.md)
  - [Database Schema](../DATABASE_SCHEMA.md)
  - [Project Context](../PROJECT_CONTEXT.md)
  - [Engineering Decisions](../DECISIONS.md)
  - [Implementation Status](../IMPLEMENTATION_STATUS.md)
- **Data fetching and state:** Client components use React local state and effects with `apiFetch()`; there is no Redux/Zustand/React Query layer. BetterAuth's `useSession()` provides shared session state. The dashboard shell and notification bell load data on mount.
- **Types:** Domain models (`Listing`, `Order`, `Review`, `UserProfile`, `Category`, `NotificationItem`, `OwnerApplication`, etc.) are defined in `src/lib/types.ts`.
- **UI component library:** `src/components/ui/` contains reusable shadcn/Base UI-style primitives used across pages, including dialogs, dropdowns, buttons, inputs, tables, tooltips, and the image uploader. Not every primitive is used by current pages; the active feature UI is concentrated in `src/components/home`, `dashboard`, `layout`, `listings`, `auth`, `chatbot`, and `ui/image-uploader.tsx`.
- **Order status rules:** Buyer delivery confirmation requires order status `shipped`; backend enforces valid owner transitions and timestamp consistency for `shippedAt`/`deliveredAt`.
- **Repository/deployment placeholders:** Public source repository links are not present in the local project files. The only deployed client URL recorded in this project is the frontend URL above; add repository URLs or any additional environment-specific URLs if needed for handoff.
