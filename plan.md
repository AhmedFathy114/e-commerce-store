# Vendra — Project Plan & Architecture

## 1. Purpose & Scope

Vendra is an internal **desktop-only** inventory and business operations dashboard for a single Egyptian retail store (**Ahmed Store**, currency: `EGP`).

### Current Scope
- Authentication (internal dashboard login via Supabase Auth).
- Products, product variants, and product images (Supabase Storage).
- Categories with active/inactive lifecycle.
- Inventory tracking, stock valuation, low-stock alerts, manual stock adjustments, and movement history.
- Sales orders (`pending` → `confirmed` / `cancelled`) using database RPCs.
- Customers management.
- Suppliers and Purchases (`draft` → `received` / `cancelled`).
- Dashboard overview metrics and basic reports/settings (planned).

### Out of Scope
- Ecommerce storefront and online payments.
- Multi-store / multi-tenant architecture.
- Public user self-signup.
- Mobile/tablet responsive layouts.
- Accounting, tax, payroll, shipping integrations, barcode hardware, AI forecasting.

## 2. Technology Stack

- **Frontend**: React, Vite, TypeScript, React Router, Tailwind CSS, shadcn/ui (Base UI `base-nova`), Lucide icons, TanStack Query v5, `react-hot-toast`.
- **Backend / Data**: Supabase PostgreSQL (12 tables + RLS + Triggers + RPC functions), Supabase Auth, Supabase Storage (`product-images` bucket).

## 3. Frontend Architecture

``` text
src/
  components/
    ui/
    shared/
      Modal.tsx
      Pagination.tsx
    AppHeader.tsx
    AppLayout.tsx
    AppSidebar.tsx
  features/
    auth/
      login/
      query/
    dashboard/
    products/
      form/
      table/
      query/
    categories/
      table/
      query/
    inventory/
      table/
      query/
    salesOrders/
      form/
      table/
      query/
    customers/
      table/
      query/
    purchases/
      form/
      table/
      query/
    suppliers/
      table/
      query/
    reports/
    settings/
  hooks/
    useDebounce.ts
    useOnlineStatus.ts
  lib/
    utils.ts
  pages/
  providers/
    queryProvider.tsx
    supabaseProvider.tsx
  services/
    auth/
    products/
    categories/
    inventory/
    salesOrders/
    customers/
    suppliers/
    purchases/
  types/
    auth.ts
    navigation.ts
    products.ts
    categories.ts
    inventory.ts
    salesOrders.ts
    customers.ts
    suppliers.ts
    purchases.ts
```

### Architecture Conventions
- Types live in `src/types/<feature>.ts`.
- Data access lives in `src/services/<feature>/<feature>.ts` with direct Supabase queries/RPC calls.
- React Query hooks live in `src/features/<feature>/query/` (one hook per file) with toast feedback and cross-feature cache invalidation.
- Split forms and tables live in `form/` and `table/` subfolders inside each feature.
- Thin pages in `src/pages/*Page.tsx` sync filters, sort, and pagination with URL search params.
- `QueryProvider` uses `networkMode: "always"`, `retry: 1`, and `refetchOnReconnect: true` so offline failures surface immediately instead of stalling on skeletons, paired with the offline banner in `AppLayout`.
- Keep components simple, basic, comment-free, and around ~200 lines or less where practical.

## 4. Live Database Schema (Supabase)

1. **`profiles`**: `id`, `full_name`, `avatar_url`, `phone`, `is_active`, `created_at`, `updated_at`
2. **`categories`**: `id`, `name`, `slug` (UNIQUE), `description`, `is_active`, `created_at`, `updated_at`
3. **`products`**: `id`, `category_id`, `name`, `sku` (UNIQUE), `slug`, `description`, `main_image_url`, `main_image_path`, `is_active`, `created_at`, `updated_at`
4. **`product_variants`**: `id`, `product_id`, `sku` (UNIQUE), `color`, `color_hex`, `size`, `cost_price`, `selling_price`, `is_active`, `created_at`, `updated_at` (UNIQUE `product_id + color + size`)
5. **`inventory`**: `id`, `variant_id` (UNIQUE), `quantity` (>= 0), `low_stock_threshold` (default 5), `created_at`, `updated_at`
6. **`stock_movements`**: `id`, `variant_id`, `movement_type` (`IN` | `OUT`), `quantity` (> 0), `reason`, `notes`, `created_by`, `created_at`
7. **`suppliers`**: `id`, `name`, `company_name`, `phone`, `email`, `address`, `notes`, `is_active`, `created_at`, `updated_at`
8. **`purchases`**: `id`, `purchase_number` (UNIQUE), `supplier_id`, `purchase_date`, `status` (`draft` | `received` | `cancelled`), `subtotal`, `discount`, `shipping_cost`, `total_amount`, `notes`, `created_by`, `created_at`, `updated_at`
9. **`purchase_items`**: `id`, `purchase_id`, `variant_id`, `quantity` (> 0), `unit_cost`, `line_total` (generated), `created_at`
10. **`customers`**: `id`, `full_name`, `phone`, `email`, `address`, `notes`, `is_active`, `created_at`, `updated_at`
11. **`sales_orders`**: `id`, `order_number` (UNIQUE), `customer_id`, `order_date`, `status` (`pending` | `confirmed` | `cancelled`), `subtotal`, `discount`, `total_amount`, `notes`, `created_by`, `created_at`, `updated_at`
12. **`sales_order_items`**: `id`, `sales_order_id`, `variant_id`, `quantity` (> 0), `unit_price`, `line_total` (generated), `created_at`

## 5. Inventory & Transaction Rules

- Stock is never updated directly from the frontend; every stock change is an insert into `stock_movements`.
- `update_inventory_on_movement()` updates `inventory` atomically and blocks negative stock.
- **Sales Orders**: created as `pending` → `calculate_sales_order_totals` RPC computes totals → `confirm_sales_order` RPC deducts stock via `OUT` movements and marks `confirmed`. Pending orders can be marked `cancelled` without touching stock.
- **Purchases**: created as `draft` → totals calculated automatically by triggers → updating status to `received` triggers `receive_purchase_stock()` to insert `IN` movements and lock the purchase.

## 6. Delivery Progress

### Completed
- **Foundation & Layout**: Router, `AppLayout`, `AppSidebar` (with live low-stock badge), `AppHeader`, `NotFound`, `Modal`, `Pagination`, `useDebounce`, `useOnlineStatus`, offline handling, and `/login` with Supabase Auth.
- **Products**: Full CRUD with variants, image upload to `product-images`, `is_active` DB sync across product & variants, view/edit/deactivate/delete modals, URL filters/sort/pagination.
- **Categories**: Full CRUD with `is_active`, linked product counts, deactivate/delete modal, URL filters/sort/pagination.
- **Inventory**: Live KPI cards (`Stock on hand`, `Inventory value`, `Low stock`, `Out of stock`), `Adjust stock` modal (via `stock_movements`), `Movement history` modal (with pagination & `By` user column), and `Stock levels` table with URL filters/sort/pagination.
- **Sales Orders**: Create order modal (`calculate_sales_order_totals` RPC), order details modal (`confirm_sales_order` RPC, cancel pending order, Print/Save PDF), and `All orders` table with search, status, date range (`From`/`To`), sort, and pagination.
- **Customers**: Full CRUD (`Add`/`Edit`/`View`/`Delete` or `Mark as Inactive` when linked to sales orders), customer details modal with order history and confirmed spending, URL search/sort/pagination.
- **Suppliers**: Full CRUD (`Add`/`Edit`/`View`/`Delete` or `Mark as Inactive` when linked to purchases), supplier details modal with purchase history and received purchases total, URL search/sort/pagination.
- **Purchases**: Create draft purchase modal (supplier, items with auto-filled `cost_price`, `shipping_cost`, `discount`, totals computed automatically by DB triggers), purchase details modal (`Mark as received` triggers `receive_purchase_stock()` to add `IN` stock movements and lock purchase; `Cancel purchase` for drafts; Print/Save PDF), and `Purchase orders` table with search, status, date range (`From`/`To`), sort, and pagination.

### Remaining
- **Dashboard Overview**: Summary KPIs, charts, recent orders, and low-stock alerts under `DashboardHeader`.
- **Reports & Settings**: Planned later phase.
