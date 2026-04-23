# Next.js Routing Scaffold Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scaffold the full Next.js App Router route structure for the Leader Computers website with stub pages, layout groups, cart drawer wiring, and admin auth middleware.

**Architecture:** Two route groups — `(public)` with shared header/footer/cart-drawer layout, and `(admin)` with an isolated auth-gated layout. All pages are stubs returning minimal JSX. The cart is a client-side drawer component mounted in the public layout. Admin routes are protected by NextAuth middleware.

**Tech Stack:** Next.js 15 (App Router), React 19, TypeScript, NextAuth v5 (Auth.js), Playwright (routing smoke tests)

---

## Project Location

Work in `leader-site/` — a sibling directory to `leader-wiki/`:

```
Leader Computers Website Concept - V2/
├── leader-wiki/       ← wiki (you are here)
└── leader-site/       ← Next.js project (create this)
```

All file paths below are relative to `leader-site/`.

---

## File Map

| File | Responsibility |
|------|---------------|
| `app/(public)/layout.tsx` | Public layout — header, footer, CartDrawer |
| `app/(public)/page.tsx` | Homepage stub |
| `app/(public)/copilot-plus/page.tsx` | Copilot+ feature section stub |
| `app/(public)/products/[category]/page.tsx` | Category listing stub |
| `app/(public)/products/[category]/[product]/page.tsx` | Product detail stub |
| `app/(public)/products/page.tsx` | Redirect `/products` → `/` |
| `app/(public)/checkout/page.tsx` | Checkout form stub |
| `app/(public)/order/[intent-id]/page.tsx` | Order confirmation stub |
| `app/(public)/support/page.tsx` | Support landing stub |
| `app/(public)/support/downloads/page.tsx` | Downloads listing stub |
| `app/(admin)/layout.tsx` | Admin layout — isolated, session-aware |
| `app/(admin)/leader-admin/page.tsx` | Admin dashboard stub |
| `app/(admin)/leader-admin/orders/[intent-id]/page.tsx` | Admin order detail stub |
| `components/CartDrawer.tsx` | Cart slide-out — client component, toggle via context |
| `contexts/CartContext.tsx` | Cart open/close state — wraps public layout |
| `middleware.ts` | Protect `/leader-admin/*` — redirect unauthenticated to sign-in |
| `auth.ts` | NextAuth config — Google OAuth provider |
| `e2e/routing.spec.ts` | Playwright smoke tests — all routes return 200 + expected heading |

---

## Tasks

---

### Task 1: Initialise Next.js project

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json` (via CLI)

- [ ] **Step 1: Scaffold project**

Run from `Leader Computers Website Concept - V2/`:
```bash
npx create-next-app@latest leader-site \
  --typescript \
  --app \
  --no-src-dir \
  --no-tailwind \
  --eslint \
  --import-alias "@/*"
cd leader-site
```

- [ ] **Step 2: Remove default boilerplate**

Delete the files Next.js generates that we won't use:
```bash
rm app/page.tsx app/globals.css app/layout.tsx app/page.module.css public/next.svg public/vercel.svg
```

- [ ] **Step 3: Verify dev server starts**

```bash
npm run dev
```

Expected: server starts on `http://localhost:3000`. A 404 page is fine — we deleted the root page.

- [ ] **Step 4: Commit**

```bash
git init
git add .
git commit -m "chore: initialise Next.js 15 project"
```

---

### Task 2: Install Playwright and write initial failing test

**Files:**
- Create: `e2e/routing.spec.ts`
- Create: `playwright.config.ts`

- [ ] **Step 1: Install Playwright**

```bash
npm init playwright@latest
```

When prompted:
- Where to put your end-to-end tests: `e2e`
- Add GitHub Actions workflow: No
- Install Playwright browsers: Yes

- [ ] **Step 2: Remove example tests**

```bash
rm -rf e2e/example.spec.ts
```

- [ ] **Step 3: Write the routing smoke test**

Create `e2e/routing.spec.ts`:

```typescript
import { test, expect } from '@playwright/test';

const routes = [
  { path: '/', heading: 'Home' },
  { path: '/copilot-plus', heading: 'Copilot+ PCs' },
  { path: '/products/notebooks', heading: 'Notebooks' },
  { path: '/products/notebooks/leader-breeze', heading: 'Leader Breeze' },
  { path: '/checkout', heading: 'Checkout' },
  { path: '/order/123', heading: 'Order Confirmation' },
  { path: '/support', heading: 'Support' },
  { path: '/support/downloads', heading: 'Downloads' },
];

for (const { path, heading } of routes) {
  test(`${path} renders expected heading`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { name: heading })).toBeVisible();
  });
}

test('/products redirects to /', async ({ page }) => {
  await page.goto('/products');
  await expect(page).toHaveURL('/');
});
```

- [ ] **Step 4: Run tests — verify they all fail**

```bash
npx playwright test e2e/routing.spec.ts
```

Expected: all tests FAIL (routes don't exist yet).

- [ ] **Step 5: Commit**

```bash
git add e2e/ playwright.config.ts
git commit -m "test: add routing smoke tests (all failing)"
```

---

### Task 3: Set up CartContext and CartDrawer stub

**Files:**
- Create: `contexts/CartContext.tsx`
- Create: `components/CartDrawer.tsx`

- [ ] **Step 1: Create CartContext**

Create `contexts/CartContext.tsx`:

```typescript
'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

type CartContextValue = {
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <CartContext.Provider
      value={{
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
```

- [ ] **Step 2: Create CartDrawer stub**

Create `components/CartDrawer.tsx`:

```typescript
'use client';

import { useCart } from '@/contexts/CartContext';

export function CartDrawer() {
  const { isOpen, closeCart } = useCart();
  if (!isOpen) return null;
  return (
    <aside aria-label="Cart">
      <button onClick={closeCart}>Close</button>
      <p>Cart contents go here.</p>
    </aside>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add contexts/ components/
git commit -m "feat: add CartContext and CartDrawer stub"
```

---

### Task 4: Create (public) layout

**Files:**
- Create: `app/(public)/layout.tsx`

- [ ] **Step 1: Create the public layout**

Create `app/(public)/layout.tsx`:

```typescript
import { ReactNode } from 'react';
import { CartProvider } from '@/contexts/CartContext';
import { CartDrawer } from '@/components/CartDrawer';

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <CartProvider>
      <header>
        <nav aria-label="Main navigation">
          <a href="/">Leader Computers</a>
        </nav>
      </header>
      <main>{children}</main>
      <CartDrawer />
      <footer>
        <p>&copy; Leader Computers</p>
      </footer>
    </CartProvider>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/
git commit -m "feat: add public layout with cart drawer"
```

---

### Task 5: Create homepage stub

**Files:**
- Create: `app/(public)/page.tsx`

- [ ] **Step 1: Create homepage**

Create `app/(public)/page.tsx`:

```typescript
export default function HomePage() {
  return (
    <section>
      <h1>Home</h1>
      <p>Hero, Copilot+ teaser, value props, and contact form go here.</p>
    </section>
  );
}
```

- [ ] **Step 2: Run homepage test**

```bash
npx playwright test e2e/routing.spec.ts --grep "/ renders"
```

Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add app/\(public\)/page.tsx
git commit -m "feat: add homepage stub"
```

---

### Task 6: Create Copilot+ page stub

**Files:**
- Create: `app/(public)/copilot-plus/page.tsx`

- [ ] **Step 1: Create Copilot+ page**

Create `app/(public)/copilot-plus/page.tsx`:

```typescript
export default function CopilotPlusPage() {
  return (
    <section>
      <h1>Copilot+ PCs</h1>
      <p>Marketing content and product listing go here.</p>
    </section>
  );
}
```

- [ ] **Step 2: Run test**

```bash
npx playwright test e2e/routing.spec.ts --grep "copilot-plus"
```

Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add app/\(public\)/copilot-plus/
git commit -m "feat: add Copilot+ page stub"
```

---

### Task 7: Create product category and product detail stubs

**Files:**
- Create: `app/(public)/products/[category]/page.tsx`
- Create: `app/(public)/products/[category]/[product]/page.tsx`

- [ ] **Step 1: Create category page**

Create `app/(public)/products/[category]/page.tsx`:

```typescript
type Props = { params: Promise<{ category: string }> };

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  const heading = category.charAt(0).toUpperCase() + category.slice(1).replace(/-/g, ' ');
  return (
    <section>
      <h1>{heading}</h1>
      <p>Product listing for {category} goes here.</p>
    </section>
  );
}
```

- [ ] **Step 2: Create product detail page**

Create `app/(public)/products/[category]/[product]/page.tsx`:

```typescript
type Props = { params: Promise<{ category: string; product: string }> };

export default async function ProductPage({ params }: Props) {
  const { product } = await params;
  const heading = product
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
  return (
    <section>
      <h1>{heading}</h1>
      <p>Product detail and configurator go here.</p>
    </section>
  );
}
```

- [ ] **Step 3: Run tests**

```bash
npx playwright test e2e/routing.spec.ts --grep "products"
```

Expected: PASS for `/products/notebooks` and `/products/notebooks/leader-breeze`

- [ ] **Step 4: Commit**

```bash
git add app/\(public\)/products/
git commit -m "feat: add product category and detail page stubs"
```

---

### Task 8: Add /products redirect

**Files:**
- Create: `app/(public)/products/page.tsx`

- [ ] **Step 1: Create redirect page**

Create `app/(public)/products/page.tsx`:

```typescript
import { redirect } from 'next/navigation';

export default function ProductsIndexPage() {
  redirect('/');
}
```

- [ ] **Step 2: Run test**

```bash
npx playwright test e2e/routing.spec.ts --grep "products redirects"
```

Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add app/\(public\)/products/page.tsx
git commit -m "feat: redirect /products to homepage"
```

---

### Task 9: Create checkout and order confirmation stubs

**Files:**
- Create: `app/(public)/checkout/page.tsx`
- Create: `app/(public)/order/[intent-id]/page.tsx`

- [ ] **Step 1: Create checkout page**

Create `app/(public)/checkout/page.tsx`:

```typescript
export default function CheckoutPage() {
  return (
    <section>
      <h1>Checkout</h1>
      <p>Customer details form and cart summary go here.</p>
    </section>
  );
}
```

- [ ] **Step 2: Create order confirmation page**

Create `app/(public)/order/[intent-id]/page.tsx`:

```typescript
type Props = { params: Promise<{ 'intent-id': string }> };

export default async function OrderConfirmationPage({ params }: Props) {
  const { 'intent-id': intentId } = await params;
  return (
    <section>
      <h1>Order Confirmation</h1>
      <p>Order reference: {intentId}</p>
      <p>Reseller assignment and next steps go here.</p>
    </section>
  );
}
```

- [ ] **Step 3: Run tests**

```bash
npx playwright test e2e/routing.spec.ts --grep "checkout|order"
```

Expected: PASS for both routes

- [ ] **Step 4: Commit**

```bash
git add app/\(public\)/checkout/ app/\(public\)/order/
git commit -m "feat: add checkout and order confirmation stubs"
```

---

### Task 10: Create support page stubs

**Files:**
- Create: `app/(public)/support/page.tsx`
- Create: `app/(public)/support/downloads/page.tsx`

- [ ] **Step 1: Create support landing page**

Create `app/(public)/support/page.tsx`:

```typescript
export default function SupportPage() {
  return (
    <section>
      <h1>Support</h1>
      <p>Links to downloads and external ticket system go here.</p>
    </section>
  );
}
```

- [ ] **Step 2: Create downloads page**

Create `app/(public)/support/downloads/page.tsx`:

```typescript
export default function DownloadsPage() {
  return (
    <section>
      <h1>Downloads</h1>
      <p>Driver and firmware downloads by category go here.</p>
    </section>
  );
}
```

- [ ] **Step 3: Run tests**

```bash
npx playwright test e2e/routing.spec.ts --grep "support"
```

Expected: PASS for both `/support` and `/support/downloads`

- [ ] **Step 4: Commit**

```bash
git add app/\(public\)/support/
git commit -m "feat: add support and downloads page stubs"
```

---

### Task 11: Set up NextAuth and admin middleware

**Files:**
- Create: `auth.ts`
- Create: `middleware.ts`

- [ ] **Step 1: Install NextAuth v5**

```bash
npm install next-auth@beta
```

- [ ] **Step 2: Add environment variables**

Create `.env.local`:

```
AUTH_SECRET=replace-with-output-of-npx-auth-secret
AUTH_GOOGLE_ID=your-google-client-id
AUTH_GOOGLE_SECRET=your-google-client-secret
```

Generate a secret:
```bash
npx auth secret
```

Copy the output into `AUTH_SECRET`.

Add `.env.local` to `.gitignore`:
```bash
echo ".env.local" >> .gitignore
```

- [ ] **Step 3: Create auth config**

Create `auth.ts`:

```typescript
import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [Google],
  pages: {
    signIn: '/leader-admin/sign-in',
  },
});
```

- [ ] **Step 4: Create middleware**

Create `middleware.ts`:

```typescript
import { auth } from '@/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const isAdminRoute = req.nextUrl.pathname.startsWith('/leader-admin');
  const isSignInPage = req.nextUrl.pathname === '/leader-admin/sign-in';
  if (isAdminRoute && !isSignInPage && !req.auth) {
    return NextResponse.redirect(new URL('/leader-admin/sign-in', req.url));
  }
});

export const config = {
  matcher: ['/leader-admin/:path*'],
};
```

- [ ] **Step 5: Commit**

```bash
git add auth.ts middleware.ts .gitignore
git commit -m "feat: add NextAuth config and admin route middleware"
```

---

### Task 12: Create (admin) layout and admin page stubs

**Files:**
- Create: `app/(admin)/layout.tsx`
- Create: `app/(admin)/leader-admin/sign-in/page.tsx`
- Create: `app/(admin)/leader-admin/page.tsx`
- Create: `app/(admin)/leader-admin/orders/[intent-id]/page.tsx`

- [ ] **Step 1: Create admin layout**

Create `app/(admin)/layout.tsx`:

```typescript
import { ReactNode } from 'react';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div>
      <header>
        <nav aria-label="Admin navigation">
          <a href="/leader-admin">Leader Admin</a>
        </nav>
      </header>
      <main>{children}</main>
    </div>
  );
}
```

- [ ] **Step 2: Create sign-in page**

Create `app/(admin)/leader-admin/sign-in/page.tsx`:

```typescript
import { signIn } from '@/auth';

export default function SignInPage() {
  return (
    <section>
      <h1>Admin Sign In</h1>
      <form
        action={async () => {
          'use server';
          await signIn('google', { redirectTo: '/leader-admin' });
        }}
      >
        <button type="submit">Sign in with Google</button>
      </form>
    </section>
  );
}
```

- [ ] **Step 3: Create admin dashboard stub**

Create `app/(admin)/leader-admin/page.tsx`:

```typescript
export default function AdminDashboardPage() {
  return (
    <section>
      <h1>Admin Dashboard</h1>
      <p>ORDER_INTENT list and status summary go here.</p>
    </section>
  );
}
```

- [ ] **Step 4: Create admin order detail stub**

Create `app/(admin)/leader-admin/orders/[intent-id]/page.tsx`:

```typescript
type Props = { params: Promise<{ 'intent-id': string }> };

export default async function AdminOrderPage({ params }: Props) {
  const { 'intent-id': intentId } = await params;
  return (
    <section>
      <h1>Order {intentId}</h1>
      <p>Customer info, cart snapshot, reseller assignment, and status go here.</p>
    </section>
  );
}
```

- [ ] **Step 5: Add also the NextAuth route handler**

Create `app/api/auth/[...nextauth]/route.ts`:

```typescript
import { handlers } from '@/auth';
export const { GET, POST } = handlers;
```

- [ ] **Step 6: Commit**

```bash
git add app/\(admin\)/ app/api/
git commit -m "feat: add admin layout, sign-in, dashboard, and order detail stubs"
```

---

### Task 13: Add root layout and run full test suite

**Files:**
- Create: `app/layout.tsx`

- [ ] **Step 1: Create root layout**

Next.js App Router requires a root `layout.tsx` at `app/`. This is a minimal shell — actual layouts live in the route groups.

Create `app/layout.tsx`:

```typescript
import { ReactNode } from 'react';

export const metadata = {
  title: 'Leader Computers',
  description: 'Australian PC Manufacturer',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 2: Run full Playwright test suite**

```bash
npx playwright test e2e/routing.spec.ts
```

Expected: all tests PASS

- [ ] **Step 3: Run Next.js build to verify no type errors**

```bash
npm run build
```

Expected: build succeeds with no errors.

- [ ] **Step 4: Final commit**

```bash
git add app/layout.tsx
git commit -m "feat: add root layout — routing scaffold complete"
```

---

## Done

At this point the full routing scaffold is in place:
- All public routes return stubs with correct headings
- `/products` redirects to `/`
- Admin routes redirect unauthenticated users to sign-in
- Cart drawer is wired to context and mounted in the public layout
- All Playwright routing smoke tests pass
- `next build` succeeds
