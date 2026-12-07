# AGENTS.md — Stockly

## 1. Project Context

Stockly is an internal inventory and business management dashboard for a **single retail store**. The initial demo business is an Egyptian clothing store named Ahmed Store.

Stockly is **not an ecommerce storefront and not a multi-tenant SaaS** in the current scope. A website may send sales orders in a later phase, but the current work is the internal dashboard and its backend.

The project manages:
- Products, categories, and product variants.
- Inventory and stock movements.
- Suppliers and purchase orders.
- Customers and sales orders.
- Reports and store settings (planned; not part of the current core implementation).

Read `design.md` for UI/UX requirements and `plan.md` for any additional project scope or delivery decisions. If those files conflict with this document or the current database implementation, inspect the actual project and ask before changing established business rules.

## 2. Working Rules

- Inspect the existing codebase and Supabase schema before editing.
- Preserve established project conventions unless there is a clear reason to change them.
- Implement only the requested scope.
- Do not silently add features, dependencies, integrations, or architectural layers.
- Ask before making changes that affect database structure, authentication, permissions, deployment, or core business rules.
- Do not claim a feature is complete unless it works and has been verified.
- Prefer small, reviewable changes over large rewrites.
- Keep the implementation understandable for a developer learning the codebase.
- Do not assume a function, trigger, policy, or database change exists just because it is described in a plan or previous notes. Verify it in the actual Supabase project or SQL files.

## 3. Code Quality

- Use TypeScript and strict types where the project is configured for it.
- Avoid `any`; use a safe type or explain why an exception is necessary.
- Keep components focused and reusable.
- Separate UI, data access, validation, and business logic.
- Keep feature-specific code inside its feature where practical.
- Avoid duplicated business rules.
- Use clear, consistent naming.
- Handle loading, empty, success, and error states.
- Do not leave dead buttons, fake links, or unfinished interactions without clearly marking them.
- Remove unused imports and debug output before finishing.
- Keep comments minimal. Add a short comment only when the reason or behavior is not obvious.

## 4. Frontend Rules

- Use the existing frontend stack and conventions.
- Use React components and the router already configured in the project.
- Use **TanStack Query (React Query)** for remote/server state.
- Keep transient UI state local.
- Organize data access into feature services and React Query hooks (for example, `features/<feature>/services` and `features/<feature>/hooks`) when consistent with the existing codebase.
- Use the existing Supabase client for database, auth, and storage access.
- Use React Hook Form and Zod only if already adopted or explicitly requested.
- Reuse the project's design-system components.
- Keep layouts responsive and keyboard accessible.
- Do not put database credentials or privileged keys in browser code.
- Never expose the Supabase service-role key in frontend code.
- Do not duplicate server data in unrelated page-level constants.
- Prefer calling database RPC functions for operations whose business logic is implemented in PostgreSQL; do not reimplement that logic in React.

## 5. Data and Backend Rules

- PostgreSQL through Supabase is the current database.
- Supabase Auth is used for internal dashboard authentication.
- Supabase Storage is used for product images.
- The current application is single-store: do not add `stores`, `store_members`, tenant scoping, or multi-tenant abstractions unless the project scope is explicitly changed.
- Internal users are added by the owner/admin; public self-signup is not part of the current dashboard flow.
- `profiles` represents internal authenticated system users.
- `customers` and `suppliers` are business records; they are not Supabase Auth users by default.
- Use foreign keys, constraints, and indexes for relational integrity.
- Use precise decimal types for monetary values (`NUMERIC` in PostgreSQL).
- Validate external input at trusted boundaries.
- Never trust client-supplied prices, totals, or stock balances without database-side validation/calculation appropriate to the operation.
- Never expose Supabase service-role credentials to the client.
- Enforce access through Supabase RLS and database permissions, not only through the UI.
- Current RLS policies have generally been created for authenticated dashboard users. Review and harden them before production; do not silently broaden permissions or weaken RLS to make a feature work.

## 6. Current Data Model

The current core schema includes the following tables. Inspect the live schema for exact column names and constraints before writing migrations or queries.

### Authentication and catalog
- `profiles`: internal user profile linked to `auth.users`.
- `categories`: product categories.
- `products`: product-level information and category relationship.
- `product_variants`: SKU, color, size, cost price, selling price, and product relationship.

### Inventory
- `inventory`: current quantity and low-stock threshold, with one inventory record per variant.
- `stock_movements`: immutable-in-practice history of stock IN/OUT movements, linked to a product variant and optionally the profile that created the movement.

### Purchasing
- `suppliers`: supplier contact and business information.
- `purchases`: purchase header, supplier, date, status, totals, discount, shipping cost, and notes.
- `purchase_items`: purchase lines with variant, quantity, unit cost, and generated line total.

### Sales
- `customers`: customer contact and business information.
- `sales_orders`: sales order header, optional customer, date, status, subtotal, discount, total, and notes.
- `sales_order_items`: sales order lines with variant, quantity, unit price, and generated line total.

Important relationships and rules:
- A product can have multiple variants.
- Inventory is tracked per `product_variant`, not directly on `products`.
- `inventory.variant_id` is unique.
- `purchase_items.line_total` and `sales_order_items.line_total` are database-generated from quantity multiplied by unit price.
- Purchase item `unit_cost` and sales item `unit_price` are stored on the transaction line. Do not recalculate historical transaction lines from the product's current prices.

## 7. Critical Inventory and Transaction Rules

These rules must not be broken:

- Never allow negative stock.
- Stock changes must be recorded through `stock_movements`.
- Do not update `inventory.quantity` directly from frontend code.
- The `update_inventory_on_movement()` trigger updates inventory after a stock movement is inserted:
  - `IN` increases stock (and can create the inventory row).
  - `OUT` decreases stock only when enough stock exists.
  - An insufficient-stock error aborts the transaction.
- Movement insertion and inventory balance update must remain atomic.
- Do not edit or delete historical stock movements to correct a mistake; use a compensating movement if an adjustment workflow is added.
- Do not allow a sale to deduct stock more than once.
- Do not allow a purchase receipt to add stock more than once.
- Keep stock-changing operations concurrency-safe.
- Do not invent a stock movement directly from a UI-only state change. Use the database workflow.

### Sales order lifecycle

Sales orders use these statuses:
- `pending`: waiting for an internal admin decision.
- `confirmed`: accepted by the admin; stock has been deducted.
- `cancelled`: rejected/cancelled; no stock is deducted.

Expected behavior:
- Creating a sales order and its items does not deduct stock.
- `calculate_sales_order_totals(p_sales_order_id UUID)` calculates `subtotal` and `total_amount` from the order items and the order discount. It returns `VOID`.
- `confirm_sales_order(p_sales_order_id UUID)` accepts only a pending order, checks that it has items, inserts `OUT` rows into `stock_movements`, then changes the order status to `confirmed`.
- The existing stock movement trigger performs the actual inventory deduction.
- If any item cannot be fulfilled because stock is insufficient, the database transaction must fail and roll back the confirmation and all movements from that attempt.
- Repeated confirmation must not deduct stock again; the function checks the order state and locks the order row.
- Cancellation is intentionally simple in the current scope: changing a pending order to `cancelled` does not change stock. Do not build a dedicated cancellation workflow unless requested.
- Do not add a “restore stock on cancelling a confirmed order” workflow. That is not part of the current agreed scope.

Frontend guidance:
- Call `calculate_sales_order_totals` after creating the sales order and inserting all its items, unless the database workflow is later consolidated into a single create-order RPC.
- Call `confirm_sales_order` through Supabase RPC when the admin accepts an order.
- Do not implement stock deduction in the frontend.
- The sales status default/check constraint should support `pending`, `confirmed`, and `cancelled`. Verify the live database before relying on this.

### Purchase lifecycle

Purchases use these statuses:
- `draft`: purchase is still being prepared.
- `received`: the purchase has been received and its quantities have been added to inventory.
- `cancelled`: purchase is cancelled.

Expected behavior:
- Draft purchases do not change inventory.
- Purchase item totals and purchase header totals are calculated by database logic already added to the project. Inspect the actual SQL/function names before calling any of these functions directly.
- When a purchase transitions from `draft` to `received`, `receive_purchase_stock()` creates `IN` stock movements for its items.
- The stock movement trigger then increases inventory.
- A received or cancelled purchase is locked against later modification by the purchase protection logic.
- Do not change the `draft` status to `pending`; the purchase workflow intentionally differs from the sales workflow.
- Do not add a separate purchase receipt implementation in the frontend.

## 8. Known Database Functions and Triggers

The following names are established in the current project context. Verify their existence and exact signatures in Supabase before implementation; do not guess names for other purchase-total or guard functions.

### Functions relevant to frontend RPC calls

| Function | Arguments | Return | Intended use |
|---|---|---|---|
| `calculate_sales_order_totals` | `p_sales_order_id UUID` | `VOID` | Calculate a sales order's subtotal and total after its items are inserted. |
| `confirm_sales_order` | `p_sales_order_id UUID` | `VOID` | Accept a pending sales order and create OUT stock movements, causing inventory deduction. |

`calculate_sales_order_totals` and `confirm_sales_order` are PostgreSQL functions intended to be called through `supabase.rpc(...)` where appropriate.

The purchase total calculation is database-driven, but confirm exact function names and signatures from the live schema before calling them. Do not invent a function name based on a description.

### Trigger functions (not normally called directly from frontend)

| Function | Purpose |
|---|---|
| `handle_new_user()` | Creates a `profiles` row when a new Supabase Auth user is created. |
| `set_updated_at()` | Sets `updated_at` before updates on supported tables. |
| `update_inventory_on_movement()` | Applies an inserted stock movement to `inventory`. |
| `receive_purchase_stock()` | Creates stock IN movements when a purchase is received. |
| `prevent_locked_purchase_modification()` | Prevents changes to a purchase after it is received or cancelled. |

There is also a purchase-item guard and purchase-total recalculation logic. Their exact function names and signatures must be checked in the database before referring to them in code or documentation.

## 9. Storage

- Supabase Storage bucket: `product-images`.
- The bucket is currently configured as public for product image display.
- The database stores the product image URL and storage path (`main_image_url` and `main_image_path`).
- Authenticated users have upload/update/delete policies in the current setup.
- Validate file type and size in the UI and preserve the existing Storage policies.
- Do not expose privileged keys in the browser.

## 10. UI and UX Rules

- Follow the visual system in `design.md`.
- Keep navigation and page patterns consistent.
- Use clear labels and actionable feedback.
- Provide confirmation for destructive or stock-affecting actions.
- Do not rely on color alone to communicate status.
- Include responsive behavior for desktop, tablet, and mobile.
- Ensure forms have labels, validation messages, and accessible focus states.
- Use EGP consistently for the initial store scenario.
- Keep the current scope focused on the internal dashboard. Reports and Settings are planned areas, but do not invent their requirements or database schema without an explicit task.

## 11. Testing Requirements

For every relevant change:
- Test calculations and business rules.
- Test database transaction behavior and trigger side effects.
- Test error and edge cases, not only the happy path.
- Verify stock is not duplicated or lost after repeated actions.
- Verify RLS and authorization for protected data.
- Run relevant tests and type checks.
- Report any checks that could not be run.

Critical scenarios:
- Receiving a draft purchase once adds stock once.
- A repeated or invalid receipt must not add stock again.
- Confirming a pending sales order once deducts stock once.
- Repeated confirmation must not deduct stock again.
- Insufficient stock must block sales confirmation and roll back all movements from that confirmation.
- Sales order cancellation while pending must not change stock.
- Every stock adjustment must create a stock movement.
- Updating ordinary product/customer/supplier/profile data must not accidentally change stock.
- Refreshing the app must preserve persisted data.

## 12. Security and Secrets

- Keep secrets in environment variables.
- Never commit `.env` files or credentials.
- Maintain `.env.example` with placeholder values only.
- Do not weaken RLS or authorization to make a feature work.
- Never expose the Supabase service-role key in frontend code.
- Validate uploaded file types and sizes.
- Avoid returning sensitive implementation details in user-facing errors.
- Do not change production data or deploy without explicit approval.

## 13. Git and Change Management

- Do not overwrite unrelated user changes.
- Do not run destructive commands without approval.
- Keep changes scoped to the task.
- Do not create commits, push branches, or deploy unless requested.
- Summarize files changed and important decisions after implementation.
- List tests and checks performed, including failures.

## 14. Completion Report

At the end of each task, report:
1. What changed.
2. Important implementation details.
3. Files created or modified.
4. Tests and checks run.
5. Known limitations or follow-up work.

Do not mark incomplete work as complete.
