# Vendra — Design Specification

## 1. Product Overview

Vendra is an internal **desktop-only** business dashboard for a single Egyptian clothing store (**Ahmed Store**, currency: `EGP`).

## 2. Visual System

- **Theme**: Light theme only.
- **Surfaces**: White cards (`bg-white`, `rounded-2xl`, `border-slate-200`) on a subtle neutral canvas (`bg-gray-50`).
- **Typography**: Dark slate primary text (`text-slate-900`), muted secondary text (`text-slate-500` / `text-slate-400`), `tabular-nums` on numbers and prices.
- **Primary Accent**: Indigo (`bg-indigo-600`, `hover:bg-indigo-700`, active nav `bg-indigo-50 text-indigo-600`).
- **Currency**: `EGP` formatted via `formatCurrency()` (`EGP 1,250`).
- **Cursor**: All interactive buttons, selects, dropdown items, and clickable controls use `cursor-pointer`.

## 3. Application Shell (Desktop-Only)

- **Grid Layout (`AppLayout`)**: Fixed `16rem` left sidebar + scrollable main column (`max-w-275` centered content container with `px-6 pt-4`).
- **Offline Banner**: When `navigator.onLine` is false, a red banner appears under the header (`You are offline. Please check your internet connection.`).
- **Sidebar (`AppSidebar`)**:
  - Brand mark (**Vendra**) + Store card (**Ahmed Store**).
  - Navigation items: `Overview`, `Products`, `Categories`, `Inventory` (live low-stock badge, hidden at `0`, capped at `999+`), `Sales Orders`, `Purchases`, `Suppliers`, `Customers`, `Reports`, `Settings`.
- **Header (`AppHeader`)**: User profile info + Logout button.

## 4. Shared UI Patterns

- **Page Header**: Title (`text-2xl font-bold text-slate-900`), short muted subtitle, and primary action button on the right.
- **Filters Row**: Search input (`h-10`, debounced) + `Select` filters (`h-10`) + optional date inputs (`h-10`) + ghost `Reset` button when active. Synced with URL search params.
- **Tables**:
  - White card (`rounded-2xl border-slate-200`) with top bar (title + indigo full-count pill badge + subtitle on the left, Sort `Select` on the right).
  - `table-fixed` with centered uppercase headers (`text-center text-[11px] uppercase tracking-wider text-slate-400`) and zero horizontal scroll.
  - Loading state: dedicated `*TableSkeleton` component.
  - Empty & Error states: centered message inside the table card.
  - Inactive rows: dimmed (`opacity-65`) with `Delete` hidden in the 3-dots menu.
  - Footer: shared `Pagination` (`Prev` / `page / totalPages` / `Next`), hidden automatically when `totalPages <= 1`.
- **Modals (`components/shared/Modal.tsx`)**:
  - Form modals use `disablePointerDismissal` so clicking outside does not discard input.
  - Scrollable view/history/details modals keep Header and Footer fixed, display ~4 rows with inner table scroll (`max-h-56`), and include `Pagination` (hidden when `totalPages <= 1`).
- **Feedback**: `react-hot-toast` notifications for all create, update, confirm, cancel, deactivate, and delete actions.

## 5. Status Badges

Status badges always combine a colored dot and clear text label:
- **In Stock / Active / Confirmed / Received**: Emerald (`bg-emerald-50 text-emerald-700`, dot `bg-emerald-500`).
- **Low Stock / Pending / Draft**: Amber (`bg-amber-50 text-amber-700`, dot `bg-amber-500`).
- **Out of Stock / Cancelled**: Red (`bg-red-50 text-red-700`, dot `bg-red-500`).
- **Inactive**: Slate (`bg-slate-100 text-slate-600`, dot `bg-slate-400`).

## 6. Page Specifications

### 6.1 Products (Implemented)
- **Table**: Product (image without border or icon fallback + name + variant count), SKU, Category, Selling Price, Cost Price, Stock, Status, Actions (3-dots menu: View, Edit, Delete/Deactivate).
- **Add/Edit Modal**: Basic fields (name, SKU, active category select, status, description, image upload to `product-images`) + Variant cards (color select: Black/Blue/Green/Red, size select: XS–3XL, SKU, cost/selling price, status synced with product).
- **Details Modal**: Product summary + variant breakdown table.

### 6.2 Categories (Implemented)
- **Table**: Category (icon + name), Slug pill, Description, Products count badge, Status (`Active` / `Inactive`), Actions (3-dots menu: Edit, Delete/Deactivate).
- **Add/Edit Modal**: Name, manual Slug, Description, Status.

### 6.3 Inventory (Implemented)
- **Header**: `Movement history` outline button + `+ Adjust stock` primary button.
- **KPI Cards (4-column grid)**: `Stock on hand` (units), `Inventory value` (`SUM(quantity × cost_price)` in EGP), `Low stock` (active variants), `Out of stock` (active variants).
- **Stock Levels Table**: Product, Variant (color dot + `Color / Size`), SKU, Quantity, Reorder level (`low_stock_threshold`), Status, Last updated.
- **Adjust Stock Modal**: Active variant select, Movement type (`IN` / `OUT`), Quantity, Reason, Notes.
- **Movement History Modal**: Paginated table of `stock_movements` (Date, Product/Variant, Type badge, `+Qty`/`-Qty`, Reason/Notes, `By` profile name or `System`).

### 6.4 Sales Orders (Implemented)
- **Header**: `+ New order` primary button.
- **Filters**: Search (`order_number` / customer), Status (`All`, `Pending`, `Confirmed`, `Cancelled`), `From` date, `To` date.
- **Table (`All orders`)**: Order ID (`#SO-...`), Customer, Date, Items count, Total, Status, Action (Eye button).
- **Create Order Modal**: Active Customer select, Date, dynamic Order items (active variants with live stock & auto-filled selling price), Discount, Notes, live Subtotal/Discount/Total summary.
- **Details Modal**: Customer, Date, Status badge, items table, totals summary, Notes; `Confirm order` & `Cancel order` buttons when `pending`, plus `Print / Save PDF` and `Close`.

### 6.5 Customers (Implemented)
- **Header**: `+ Add customer` primary button.
- **Table (`All customers`)**: Name, Phone, Email, Address, Status (`Active` / `Inactive`), Actions (3-dots menu: View, Edit, Delete/Mark as Inactive when linked to orders).
- **Add/Edit Modal**: Name, Phone, Email, Address, Status, Notes.
- **Details Modal**: Contact info, confirmed spending total, Notes, and customer sales order history table.

### 6.6 Suppliers (Implemented)
- **Header**: `+ Add supplier` primary button.
- **Table (`All suppliers`)**: Name, Company, Phone, Email, Address, Status (`Active` / `Inactive`), Actions (3-dots menu: View, Edit, Delete/Mark as Inactive when linked to purchases).
- **Add/Edit Modal**: Name, Company, Phone, Email, Address, Status, Notes.
- **Details Modal**: Contact info, received purchases total, Notes, and purchase history table (`max-h-56` + `Pagination` hidden when `totalPages <= 1`).

### 6.7 Purchases (Implemented)
- **Header**: `+ New purchase` primary button.
- **Filters**: Search (`purchase_number` / supplier), Status (`All`, `Draft`, `Received`, `Cancelled`), `From` date, `To` date.
- **Table (`Purchase orders`)**: Purchase ID (`#PO-...`), Supplier, Date, Items count, Total, Status (`Draft` / `Received` / `Cancelled`), Action (Eye button).
- **Create Purchase Modal**: Active Supplier select, Date, dynamic Order items (active variants with live stock & auto-filled `cost_price`), Shipping cost, Discount, Notes, live Subtotal/Shipping/Discount/Total summary.
- **Details Modal**: Supplier, Date, Status badge, items table (`max-h-56` + `Pagination` hidden when `totalPages <= 1`), totals summary, Notes; `Mark as received` & `Cancel purchase` buttons when `draft`, plus `Print / Save PDF` and `Close`.

### 6.8 Remaining Pages (Planned)
- **Overview**: KPI cards, charts, recent orders, and low-stock alerts below `DashboardHeader`.
- **Reports & Settings**: Deferred until core operational modules are complete.
