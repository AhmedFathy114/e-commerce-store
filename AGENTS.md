# AGENTS.md — Vendra

## 1. Project Context

Vendra is an internal **desktop-only** inventory and business management dashboard for a **single retail store**. The demo business is an Egyptian clothing store named **Ahmed Store** (currency: `EGP`).

Vendra is **not an ecommerce storefront and not a multi-tenant SaaS** in the current scope.

The project manages:
- Products, categories, and product variants.
- Inventory and stock movements.
- Sales orders and customers.
- Purchases and suppliers.
- Dashboard overview, reports, and settings (planned/in progress).

Read `design.md` for UI/UX rules and `plan.md` for architecture, schema, and delivery progress. Always keep `AGENTS.md`, `plan.md`, and `design.md` updated whenever a feature, schema change, or convention is added or modified.

## 2. Working Rules

- Inspect the existing codebase and live Supabase schema before editing.
- Preserve established project conventions unless there is a clear reason to change them.
- Implement only the requested scope; do not silently add features, dependencies, or extra layers.
- Ask before making changes that affect database structure, authentication, permissions, deployment, or core business rules.
- Do not claim a feature is complete unless it works and has been verified (`npm run build` + `npx eslint`).
- Keep changes small, clean, and easy to read.
- Do not assume a function, trigger, policy, or column exists—verify it in the live Supabase database.
- Always update `AGENTS.md`, `plan.md`, and `design.md` when adding new features or changing established behavior.

## 3. Code Quality

- Use TypeScript and strict types. Avoid `any`.
- Write basic, direct, hand-written code. Avoid over-engineering, wrapper boilerplate, or data-normalization layers.
- Do not add code comments.
- Keep components focused and around ~200 lines or less where practical; split large forms/tables into subfolders (`form/`, `table/`).
- Handle loading (skeletons), empty, success, offline, and error states.
- Do not leave dead buttons, fake links, or unfinished interactions.
- Remove unused imports and debug output before finishing.

## 4. Frontend Rules

- **Stack**: React, Vite, TypeScript, React Router, Tailwind CSS, shadcn/ui (Base UI `base-nova` style), Lucide icons, TanStack Query v5, `react-hot-toast`, Supabase JS client.
- **Desktop-only dashboard**: do not add mobile/responsive drawer work unless requested.
- **shadcn Base UI note**: triggers and close buttons use `render={<... />}` (not Radix `asChild`), and `SelectValue` uses a render function `{(val: string | null) => ...}`.
- **Folder conventions**:
  - Feature types: `src/types/<feature>.ts`.
  - Feature services: `src/services/<feature>/<feature>.ts` with direct `supabase.from(...)` / `supabase.rpc(...)` calls.
  - React Query hooks: `src/features/<feature>/query/use*.ts` — **one hook per file**, with `react-hot-toast` feedback and proper cross-feature cache invalidation.
  - Split UI groups: `src/features/<feature>/form/` and `src/features/<feature>/table/`.
  - Shared UI: `src/components/shared/` (`Modal.tsx` compound component, `Pagination.tsx`).
  - Shared hooks: `src/hooks/` (`useDebounce.ts`, `useOnlineStatus.ts`).
  - Thin pages: `src/pages/*Page.tsx` (URL search params for filters/sort/page).
- **Offline & query config** (`src/providers/queryProvider.tsx`): `networkMode: "always"`, `retry: 1`, `refetchOnReconnect: true`, paired with the offline banner in `AppLayout.tsx`.
- **UI consistency**:
  - All clickable elements use `cursor-pointer`.
  - Tables use `table-fixed`, centered headers (`text-center`), zero horizontal scroll, and `Pagination` at the bottom.
  - Form modals use `disablePointerDismissal`; data/details modals keep Header/Footer fixed, show ~4 rows with inner scroll (`max-h-56`), and include `Pagination` (automatically hidden when `totalPages <= 1`).
  - Inactive rows dim with `opacity-65` and hide the `Delete` action; inactive items are excluded from new forms and low-stock alerts.
  - Table count badges show the full formatted number (`toLocaleString("en-EG")`); the Sidebar Inventory low-stock badge caps at `999+` and hides when `0`.
- Never expose database credentials or the Supabase service-role key in browser code.
- Call PostgreSQL RPC functions via `supabase.rpc(...)` instead of reimplementing database business logic in React.

## 5. Data and Backend Rules

- PostgreSQL through Supabase is the database.
- Supabase Auth is used for internal dashboard authentication (`/login`; no public self-signup).
- Supabase Storage (`product-images` public bucket) is used for product images.
- Single-store scope: do not add `stores`, `store_members`, or multi-tenant scoping.
- `profiles` represents internal authenticated users; `customers` and `suppliers` are business records.
- Use `NUMERIC(12,2)` for monetary values.
- Never trust client-supplied totals or stock balances; use database generated columns, triggers, and RPCs.
- Enforce access via Supabase RLS (`authenticated` role); never weaken RLS or grant `anon` access to business tables.

## 6. Live Database Schema (12 Tables)

### Authentication & Catalog
- `profiles`: `id` (FK `auth.users`), `full_name`, `avatar_url`, `phone`, `is_active`, `created_at`, `updated_at`.
- `categories`: `id`, `name`, `slug` (UNIQUE), `description`, `is_active` (DEFAULT TRUE), `created_at`, `updated_at`.
- `products`: `id`, `category_id` (FK `categories`, nullable), `name`, `sku` (UNIQUE), `slug`, `description`, `main_image_url`, `main_image_path`, `is_active`, `created_at`, `updated_at`.
- `product_variants`: `id`, `product_id` (FK `products`), `sku` (UNIQUE), `color`, `color_hex`, `size`, `cost_price`, `selling_price`, `is_active`, `created_at`, `updated_at` (UNIQUE on `product_id + color + size`).

### Inventory
- `inventory`: `id`, `variant_id` (FK `product_variants`, UNIQUE), `quantity` (>= 0), `low_stock_threshold` (DEFAULT 5), `created_at`, `updated_at`.
- `stock_movements`: `id`, `variant_id` (FK `product_variants`), `movement_type` (`IN` | `OUT`), `quantity` (> 0), `reason` (NOT NULL), `notes`, `created_by` (FK `profiles`, DEFAULT `auth.uid()`), `created_at`.

### Purchasing
- `suppliers`: `id`, `name`, `company_name`, `phone`, `email`, `address`, `notes`, `is_active`, `created_at`, `updated_at`.
- `purchases`: `id`, `purchase_number` (UNIQUE), `supplier_id` (FK `suppliers`), `purchase_date`, `status` (`draft` | `received` | `cancelled`), `subtotal`, `discount`, `shipping_cost`, `total_amount`, `notes`, `created_by`, `created_at`, `updated_at`.
- `purchase_items`: `id`, `purchase_id` (FK `purchases`), `variant_id` (FK `product_variants`), `quantity` (> 0), `unit_cost`, `line_total` (generated), `created_at`.

### Sales
- `customers`: `id`, `full_name`, `phone`, `email`, `address`, `notes`, `is_active`, `created_at`, `updated_at`.
- `sales_orders`: `id`, `order_number` (UNIQUE), `customer_id` (FK `customers`, nullable), `order_date`, `status` (`pending` | `confirmed` | `cancelled`), `subtotal`, `discount`, `total_amount`, `notes`, `created_by`, `created_at`, `updated_at`.
- `sales_order_items`: `id`, `sales_order_id` (FK `sales_orders`), `variant_id` (FK `product_variants`), `quantity` (> 0), `unit_price`, `line_total` (generated), `created_at`.

Important rules:
- Inventory is tracked per `product_variant`, not on `products`.
- Setting a product to `Inactive` sets all its `product_variants.is_active = false` in DB; setting it back to `Active` sets all its variants back to `Active` (variants can then be toggled individually).
- Historical `purchase_items.unit_cost` and `sales_order_items.unit_price` are stored on the transaction line; never recalculate them from current product prices.

## 7. Critical Inventory & Transaction Rules

- Never allow negative stock.
- Never update `inventory.quantity` directly from frontend code—all stock changes go through `stock_movements`.
- `update_inventory_on_movement()` atomically updates `inventory` on every `stock_movements` insert and aborts on insufficient stock.
- Do not edit or delete historical `stock_movements`; add a compensating movement instead.
- Do not allow a sale to deduct stock more than once or a purchase receipt to add stock more than once.

### Sales Order Lifecycle (`pending` | `confirmed` | `cancelled`)
- Creating a sales order and inserting `sales_order_items` does not deduct stock.
- Call `supabase.rpc("calculate_sales_order_totals", { p_sales_order_id })` after inserting items.
- Call `supabase.rpc("confirm_sales_order", { p_sales_order_id })` to confirm a pending order, create `OUT` movements, and deduct stock atomically.
- Cancelling a `pending` order sets `status = 'cancelled'` without changing stock.
- Do not build a "cancel confirmed order / restore stock" workflow unless explicitly requested.

### Purchase Lifecycle (`draft` | `received` | `cancelled`)
- Draft purchases do not change inventory; triggers calculate totals automatically.
- Updating a `draft` purchase to `received` triggers `receive_purchase_stock()` to create `IN` movements and increase inventory.
- Received or cancelled purchases and their items are locked by database triggers.

## 8. Verified Database Functions & Triggers

### RPC Functions
| Function | Arguments | Return | Use |
|---|---|---|---|
| `calculate_sales_order_totals` | `p_sales_order_id uuid` | `void` | Recalculate `subtotal` and `total_amount` after inserting sales order items. |
| `confirm_sales_order` | `p_sales_order_id uuid` | `void` | Confirm a pending order, insert `OUT` movements, deduct stock. |
| `recalculate_purchase_totals` | `p_purchase_id uuid` | `void` | Recalculate purchase totals (called automatically by purchase triggers). |

### Trigger Functions
| Function | Purpose |
|---|---|
| `handle_new_user()` | Creates `profiles` row when an Auth user is created. |
| `set_updated_at()` | Updates `updated_at` before row updates. |
| `update_inventory_on_movement()` | Applies inserted `stock_movements` row to `inventory`. |
| `handle_purchase_items_totals()` | Recalculates purchase totals when `purchase_items` change. |
| `set_purchase_totals()` | Sets purchase header totals on insert/update. |
| `receive_purchase_stock()` | Inserts `IN` movements when a purchase moves to `received`. |
| `prevent_locked_purchase_modification()` | Blocks edits to `received`/`cancelled` purchases. |
| `prevent_purchase_items_modification()` | Blocks edits to items of locked purchases. |
| `prevent_purchase_status_reopen()` | Prevents reopening a `received`/`cancelled` purchase. |

## 9. Storage

- Bucket: `product-images` (public read, authenticated upload/update/delete).
- Products store `main_image_url` and `main_image_path`.
- Validate file type (JPG, PNG, WebP) and size in the UI.

## 10. Security, Git & Completion Report

- Never commit `.env` or expose service-role keys.
- Do not commit, push, or deploy unless requested.
- Run `npm run build` (`tsc -b && vite build`) and targeted `npx eslint` on all touched files before finishing.
- End each task with a concise report: what changed, files created/modified, checks run, and any notes or follow-up work.
