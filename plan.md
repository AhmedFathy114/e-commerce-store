# Stockly --- Product and Technical Development Plan

## 1. Purpose

This document defines the initial product scope, technical direction,
data responsibilities, delivery phases, and quality gates for Stockly.

Stockly is an internal inventory and business operations system for
small retail businesses. The first demo scenario is an Egyptian clothing
store named Ahmed Store.

This plan is a working baseline. Decisions marked as assumptions must be
confirmed before production launch.

## 2. Product Scope

### MVP Goals

-   Manage products, categories, and product variants.
-   Track stock by variant.
-   Record stock movements and manual adjustments.
-   Create and receive supplier purchases.
-   Create and complete customer sales orders.
-   Maintain suppliers and customers.
-   Show operational dashboard metrics and basic reports.
-   Preserve data consistency across all modules.

### Explicitly Deferred

-   Ecommerce storefront.
-   Online payments.
-   Full accounting and tax management.
-   Payroll.
-   Multi-branch operations.
-   Advanced barcode hardware workflows.
-   Shipping integrations.
-   AI forecasting.
-   Native mobile apps.
-   Enterprise approval workflows.

## 3. Technology Direction

### Frontend --- Initial Phase

-   React.
-   Vite.
-   TypeScript.
-   React Router.
-   Tailwind CSS.
-   TanStack Query for server state.
-   Axios for HTTP requests when an API exists.
-   React Hook Form and Zod for forms and validation.
-   Recharts for reports and dashboard charts.
-   Supabase client for the initial Supabase-backed phase.

Use feature-oriented folders and keep UI components, data access,
validation schemas, and domain logic separated.

### Data and Backend --- Phased Approach

Initial phase: - Supabase PostgreSQL as the database. - Supabase Auth if
authentication is included in the first usable version. - Supabase
Storage for product images. - Supabase Row Level Security for
client-accessible data.

Backend phase: - Node.js. - Express. - TypeScript. - Prisma ORM. - The
same Supabase-hosted PostgreSQL database. - REST API consumed by the
React frontend. - Supabase Storage may remain responsible for product
image storage.

Do not introduce a second database when moving to Express. The intended
migration is to move business operations and database access behind the
Express API while retaining the existing PostgreSQL database.

## 4. Architecture Principles

-   Keep the frontend independent of database implementation details.
-   Centralize data access in feature services rather than scattering
    Supabase calls across components.
-   Keep business rules in reusable domain/service functions.
-   Use TanStack Query for remote data, caching, invalidation, and
    mutation state.
-   Keep local UI state separate from server state.
-   Validate user input at the UI boundary and again at the trusted
    backend boundary.
-   Never expose Supabase service-role credentials in the browser.
-   Treat stock-changing operations as atomic transactions.
-   Prefer explicit status transitions over arbitrary status editing.
-   Keep audit-relevant inventory movements immutable.

### Suggested Frontend Structure

``` text
src/
  components/
    ui/
    shared/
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
      query/
    sales/
    purchases/
    suppliers/
    customers/
    reports/
    settings/
  hooks/
  lib/
  pages/
  providers/
  services/
    auth/
    products/
    categories/
    inventory/
  types/
    auth.ts
    products.ts
    categories.ts
    inventory.ts
```

Conventions used across features:
- Shared feature types live in `src/types/<feature>.ts`.
- Data access functions live in `src/services/<feature>/<feature>.ts` with direct Supabase queries.
- React Query hooks live in `src/features/<feature>/query/` with one hook per file (e.g., `useInventory.ts`, `useCreateStockMovement.ts`) and toast feedback via `react-hot-toast`.
- Large split UI groups (such as a multi-part form or table) are grouped in subfolders inside the feature (e.g., `form/`, `table/`).
- Shared UI primitives (`Modal`, `Pagination`) live in `src/components/shared/`, and shared hooks (`useDebounce`) live in `src/hooks/`.
- Pages in `src/pages/*Page.tsx` stay thin and compose feature components.
- Keep components simple, direct, desktop-first, and around ~200 lines or less where practical. Avoid creating folders that contain only one unnecessary file.

### Suggested Backend Structure

``` text
server/
  src/
    config/
    middleware/
    modules/
      auth/
      products/
      categories/
      inventory/
      sales/
      purchases/
      suppliers/
      customers/
      reports/
    lib/
    utils/
    app.ts
    server.ts
  prisma/
    schema.prisma
    migrations/
```

Each backend module should separate routes, controllers, services,
schemas, and data access where that separation adds value.

## 5. Database Design

Use PostgreSQL with UUID primary keys, timestamps, foreign keys,
indexes, and appropriate numeric types for money.

### Core Tables

#### stores

-   id
-   name
-   logo_url
-   email
-   phone
-   address
-   currency
-   created_at
-   updated_at

#### profiles

-   id (linked to authentication user)
-   full_name
-   avatar_url
-   created_at
-   updated_at

#### store_members

-   id
-   store_id
-   user_id
-   role
-   created_at

#### categories

-   id
-   store_id
-   name
-   description
-   created_at
-   updated_at

#### products

-   id
-   store_id
-   category_id
-   name
-   description
-   brand
-   has_variants
-   created_at
-   updated_at

#### product_images

-   id
-   product_id
-   storage_path
-   alt_text
-   sort_order
-   created_at

#### product_variants

-   id
-   product_id
-   sku
-   barcode
-   color
-   size
-   cost_price
-   selling_price
-   reorder_level
-   is_active
-   created_at
-   updated_at

#### inventory_balances

-   id
-   store_id
-   variant_id
-   quantity
-   updated_at

#### inventory_movements

-   id
-   store_id
-   variant_id
-   movement_type
-   quantity_change
-   quantity_before
-   quantity_after
-   reason
-   reference_type
-   reference_id
-   notes
-   created_by
-   created_at

#### suppliers

-   id
-   store_id
-   name
-   company_name
-   phone
-   email
-   address
-   notes
-   created_at
-   updated_at

#### customers

-   id
-   store_id
-   full_name
-   phone
-   email
-   address
-   created_at
-   updated_at

#### purchases

-   id
-   store_id
-   supplier_id
-   purchase_number
-   status
-   subtotal
-   additional_expenses
-   total
-   notes
-   ordered_at
-   received_at
-   created_by
-   created_at
-   updated_at

#### purchase_items

-   id
-   purchase_id
-   variant_id
-   quantity
-   unit_cost
-   line_total

#### sales_orders

-   id
-   store_id
-   customer_id
-   order_number
-   status
-   payment_status
-   subtotal
-   discount
-   total
-   notes
-   completed_at
-   cancelled_at
-   created_by
-   created_at
-   updated_at

#### sales_order_items

-   id
-   sales_order_id
-   variant_id
-   quantity
-   unit_price
-   discount
-   line_total

#### notifications

-   id
-   store_id
-   type
-   title
-   body
-   read_at
-   reference_type
-   reference_id
-   created_at

### Data Model Notes

-   Every business record belongs to a store.
-   A product can have one or more variants.
-   A product without selectable variants should still have one default
    variant for inventory tracking.
-   SKU should be unique within a store.
-   Inventory quantity is tracked per variant.
-   Product stock is derived from its variant balances.
-   Store money values use a fixed currency for the initial release; use
    a precise decimal representation, not floating-point arithmetic.
-   Use restrictive foreign keys or explicit archival behavior for
    records referenced by historical transactions.
-   Consider soft deletion for products, suppliers, and customers once
    transaction history exists.

## 6. Inventory and Transaction Rules

These rules are mandatory.

### Stock Increases

-   Receiving a purchase increases stock.
-   A manual increase adjustment increases stock.
-   Every increase creates an inventory movement.

### Stock Decreases

-   Completing a sales order decreases stock.
-   A manual decrease adjustment decreases stock.
-   Every decrease creates an inventory movement.

### Sales Order Rules

-   Pending orders do not affect stock in the initial MVP.
-   Completing an order validates available stock and deducts quantities
    atomically.
-   A completion operation must be idempotent; repeated requests cannot
    deduct stock twice.
-   Cancelling a completed order creates compensating movements and
    restores stock exactly once.
-   Cancelling a pending order does not affect stock.

### Purchase Rules

-   Draft and Ordered purchases do not affect stock.
-   Receiving a purchase adds quantities atomically.
-   Receiving must be idempotent.
-   A received purchase cannot be silently cancelled; use a controlled
    reversal process if reversal is supported.

### General Rules

-   Stock cannot become negative.
-   Every stock mutation must write a movement record.
-   The balance update and movement insert must succeed or fail
    together.
-   Do not edit or delete historical movements to correct mistakes;
    create compensating movements.
-   Validate all referenced variants belong to the same store as the
    transaction.

Use PostgreSQL transactions and appropriate row locking or conditional
updates to prevent concurrent sales from overselling stock.

## 7. API Direction

The Express API should expose resource-oriented REST endpoints.

Initial endpoint groups:

``` text
/auth
/stores
/products
/categories
/inventory
/inventory/movements
/sales-orders
/purchases
/suppliers
/customers
/reports
/notifications
```

Example operations: - `GET /products` - `POST /products` -
`GET /products/:id` - `PATCH /products/:id` - `DELETE /products/:id` -
`POST /sales-orders` - `POST /sales-orders/:id/complete` -
`POST /sales-orders/:id/cancel` - `POST /purchases` -
`POST /purchases/:id/receive` - `POST /inventory/adjustments` -
`GET /inventory/movements`

Use explicit action endpoints for state transitions such as complete,
cancel, and receive. Do not allow clients to update transaction statuses
freely.

API requirements: - Consistent response and error formats. - Pagination,
filtering, and sorting for list endpoints. - Input validation with
shared schemas where practical. - Authentication and store-scoped
authorization. - Request logging and centralized error handling. - API
versioning can be introduced when external consumers exist.

## 8. Supabase, Authentication, and Security

### Initial Supabase Phase

-   Enable Row Level Security on all store-owned tables.
-   Scope reads and writes to stores where the authenticated user is a
    member.
-   Keep the service-role key server-side only.
-   Use Storage policies that restrict uploads and reads to authorized
    store members.
-   Validate file type and size for product images.
-   Do not trust client-provided store IDs, prices, roles, or stock
    balances without authorization and validation.

### Express Phase

-   Verify authentication tokens on the server.
-   Derive the active user and store membership from trusted
    claims/database checks.
-   Enforce authorization in the API, not only by hiding UI controls.
-   Keep secrets in environment variables.
-   Apply rate limits to authentication and sensitive endpoints.
-   Use secure CORS configuration, security headers, and safe error
    messages.
-   Record actor IDs for sensitive inventory and transaction operations.

Authentication choice and migration details must be confirmed before
production. Prefer reusing Supabase Auth initially rather than building
custom password handling without a clear need.

## 9. Integrations

Initial: - Supabase PostgreSQL. - Supabase Auth if authentication is in
MVP. - Supabase Storage for product images.

Deferred: - Payment gateways. - Shipping providers. - Barcode scanners
and printers. - Accounting platforms. - Email/SMS providers. - AI
services.

Do not add an integration until a concrete MVP workflow requires it.

## 10. Delivery Phases

### Phase 0 --- Product and UX Foundation

-   Confirm MVP decisions.
-   Finalize user journeys and status rules.
-   Establish design tokens and application shell.
-   Define database constraints and security boundaries.

Exit criteria: - Scope and critical business rules are approved. - Main
navigation and page structure are agreed.

### Phase 1 --- Frontend Foundation

-   Create React + Vite + TypeScript application.
-   Add routing, providers, layouts, UI primitives, and feature
    structure.
-   Build responsive sidebar and topbar.
-   Add form and query infrastructure.

Exit criteria: - All primary routes render. - Shared layout works on
desktop and mobile.

### Phase 2 --- Supabase Foundation

-   Create Supabase project and environment configuration.
-   Create schema and migrations.
-   Configure RLS and Storage policies.
-   Add seed data for Ahmed Store.
-   Implement Supabase data services.

Exit criteria: - Authenticated store users can access only authorized
store data. - Seed data is available and relational constraints work.

### Phase 3 --- Catalogue and Inventory

-   Categories.
-   Products and variants.
-   Product images.
-   Inventory balances.
-   Stock movements and adjustments.

Exit criteria: - Product and variant CRUD works. - Stock adjustments are
validated and auditable.

### Phase 4 --- Purchases and Suppliers

-   Supplier CRUD.
-   Purchase creation and editing.
-   Purchase receiving.
-   Inventory movement integration.

Exit criteria: - Receiving a purchase updates stock exactly once.

### Phase 5 --- Sales and Customers

-   Customer CRUD.
-   Sales order creation.
-   Order completion and cancellation.
-   Stock validation and reversal logic.

Exit criteria: - Completing and cancelling orders updates stock
correctly and exactly once.

### Phase 6 --- Dashboard and Reports

-   Dashboard metrics.
-   Charts and activity feed.
-   Low-stock alerts.
-   Sales, purchase, and inventory reports.
-   CSV export.

Exit criteria: - Aggregates match source transactions and active
filters.

### Phase 7 --- Express Backend

-   Build Express API and Prisma schema/migrations against the existing
    PostgreSQL database.
-   Move data access and business operations behind the API.
-   Keep frontend services stable while replacing their implementation.
-   Preserve Supabase Auth if selected.
-   Keep Supabase Storage if suitable.

Exit criteria: - Frontend uses the API for business data. -
Stock-changing operations are server-side and transactional. - RLS and
server credentials remain correctly secured.

### Phase 8 --- Hardening and Release

-   Complete test coverage for critical workflows.
-   Security review.
-   Accessibility and responsive review.
-   Production environment configuration.
-   Deploy frontend and API.
-   Configure database backups and monitoring.
-   Prepare user onboarding and support process.

## 11. Testing Strategy

### Unit Tests

-   Price and discount calculations.
-   Variant stock aggregation.
-   Stock validation.
-   Purchase totals.
-   Sales order totals.
-   Status transition rules.

### Integration Tests

-   Purchase receiving updates stock and creates movements.
-   Repeated receiving does not duplicate stock.
-   Sales completion deducts stock and creates movements.
-   Repeated completion does not duplicate deductions.
-   Cancelling a completed order restores stock once.
-   Insufficient stock prevents completion.
-   Manual adjustments create correct movement records.
-   Store isolation prevents cross-store access.

### UI and End-to-End Tests

-   Create a product with variants.
-   Create a supplier and purchase.
-   Receive the purchase.
-   Create and complete a sales order.
-   Adjust inventory.
-   Filter reports and export CSV.
-   Refresh and confirm persisted data.
-   Verify empty, loading, validation, and error states.

## 12. Seed Scenario

Use an initial clothing-store dataset.

Products: - Basic Cotton T-Shirt --- Black / M: 10 units, cost 150 EGP,
selling 350 EGP. - Basic Cotton T-Shirt --- Black / L: 15 units, cost
150 EGP, selling 350 EGP. - Classic Jeans --- Blue / 32: 8 units, cost
300 EGP, selling 600 EGP. - Classic Hoodie --- Gray / L: 5 units, cost
350 EGP, selling 750 EGP.

Suppliers: - Mohammed Textile Supplies. - Cairo Fashion Wholesale. -
Modern Clothing Factory.

Customers: - Omar Hassan. - Youssef Ali. - Mariam Ahmed.

Validation scenario: 1. Complete a sale of 2 Black / M T-shirts and 1
Blue / 32 Jeans. Stock becomes 8 and 7. 2. Receive a purchase of 20
Black / M T-shirts and 10 Blue / 32 Jeans. Stock becomes 28 and 17. 3.
Increase Gray / L Hoodie stock by 5. Stock becomes 10.

Keep test data and displayed aggregates consistent with these
transactions.

## 13. Deployment and Operations

Initial deployment direction: - Frontend: Vercel or another static
frontend host. - Express API: a Node.js-compatible host. - PostgreSQL:
Supabase. - Product images: Supabase Storage.

Production requirements: - Separate development and production
environment variables. - Never commit secrets. - Apply database
migrations in a controlled release process. - Configure database backups
and verify restore procedures. - Add frontend error tracking and backend
structured logs. - Monitor API health, latency, and error rates. -
Document rollback steps.

Exact hosting providers and paid plans remain open until expected usage
and budget are known.

## 14. Open Decisions Before Production

The following require explicit confirmation: - Exact first customer
segment and business types. - Single-store MVP versus multi-branch
support. - Whether authentication is required in the first MVP. -
Whether team members and roles are MVP or later. - Whether payment
status is tracked or only cash sales are recorded. - Whether expenses
and profit reporting are required. - Whether pending orders reserve
stock. - Whether received purchases and completed sales can be reversed,
and under what rules. - Whether product variants need attributes beyond
color and size. - Arabic language and RTL support timing. - Production
hosting and budget. - Data retention, backup frequency, and support
expectations.

Do not silently turn these open decisions into product requirements.
