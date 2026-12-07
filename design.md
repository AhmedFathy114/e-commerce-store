# Stockly --- Design Specification

## 1. Product Overview

Stockly is a SaaS business dashboard for small retail businesses. The
first reference business is an Egyptian clothing store named **Ahmed
Store**.

Stockly helps store owners and employees manage products, variants,
stock, sales, purchases, suppliers, customers, and business reports from
one place.

Stockly is an internal management system, not a customer-facing
ecommerce storefront.

## 2. Product Principles

-   Make daily store operations quick and understandable.
-   Keep stock quantities consistent across products, purchases, sales,
    and adjustments.
-   Show actionable information instead of decorative dashboard metrics.
-   Use clear language, predictable navigation, and consistent
    interaction patterns.
-   Keep the first release focused on a single store and a practical
    small-business workflow.

## 3. Users and Roles

### Store Owner

-   Full access to store data and settings.
-   Manage products, categories, inventory, sales, purchases, suppliers,
    and customers.
-   View all reports.
-   Manage team members and permissions when team access is enabled.

### Manager

-   Manage day-to-day products, inventory, sales, purchases, suppliers,
    and customers.
-   View operational reports.
-   Cannot change ownership or sensitive account settings unless
    explicitly permitted.

### Employee

-   Access only the operational areas granted by the owner.
-   Typical permissions may include creating sales orders and viewing
    products.
-   Cannot manage users, roles, or store-wide settings by default.

For the initial MVP, implement Owner and Employee roles only if team
access is included. Otherwise, keep the UI prepared for roles but defer
team management.

## 4. Information Architecture

Primary sidebar navigation:

1.  Overview
2.  Products
3.  Categories
4.  Inventory
5.  Sales Orders
6.  Purchases
7.  Suppliers
8.  Customers
9.  Reports
10. Settings

Global application elements: - Store identity and store switcher
placeholder. - Global search. - Notifications. - User profile menu. -
Breadcrumbs and page title. - Contextual primary action on relevant
pages.

## 5. Page Specifications

### 5.1 Overview

Purpose: Give the owner a quick view of current business performance and
actions that need attention.

Components: - Summary cards: revenue, completed orders, product count,
inventory value. - Sales chart with selectable date range. - Recent
sales orders. - Low-stock alerts. - Best-selling products. - Recent
activity feed.

Behavior: - Metrics must be derived from the shared application data. -
Date filters must affect the relevant chart and report values. -
Clicking an alert or row should open the related record. - Empty states
should explain what action creates the first data.

### 5.2 Products

Purpose: Maintain the product catalogue and product variants.

Products list: - Image, name, SKU, category, selling price, cost price,
total available stock, and status. - Search, category filter, stock
filter, sorting, and pagination. - Add, edit, view, and delete actions.

Product form: - Name, description, category, brand (optional), barcode
(optional). - Cost price and selling price. - Product images. - Variant
configuration.

Variant fields: - Color and size where applicable. - Unique SKU per
variant. - Optional barcode. - Cost price and selling price. - Reorder
level. - Stock quantity.

Stock is tracked per variant. Product-level stock is the sum of its
variants. A product without variants uses one default inventory item.

Product details: - General information and images. - Variant stock
table. - Sales history. - Purchase history. - Inventory movement
history.

### 5.3 Categories

Components: - Category list with product count. - Add, edit, and delete
actions. - Search.

Rules: - A category cannot be deleted while products reference it. -
Show a clear explanation and offer reassignment as the next action.

### 5.4 Inventory

Purpose: Show the current stock position and explain how quantities
changed.

Components: - Total stock units. - Low-stock and out-of-stock counts. -
Inventory valuation. - Inventory table by product variant. - Stock
movement history. - Filters by status, product, category, and date.

Stock adjustment form: - Variant. - Increase or decrease. - Quantity. -
Reason. - Optional notes.

Rules: - Never allow stock below zero. - Every adjustment creates a
movement record. - Display before quantity, change quantity, after
quantity, reason, source, timestamp, and actor.

### 5.5 Sales Orders

Orders list: - Order number, customer, date, item count, total, payment
status, and order status. - Search, filters, sorting, and pagination.

Create order: - Select an existing customer or add a customer. - Add
product variants and quantities. - Show available stock. - Set unit
selling price and line discount where supported. - Apply order
discount. - Calculate subtotal, discount, and final total. - Add
optional notes.

Statuses: - Draft (optional if drafts are implemented). - Pending. -
Completed. - Cancelled.

MVP stock policy: - Pending orders do not change stock. - Completing an
order deducts stock exactly once. - A completed order can be cancelled
only through a controlled reversal that restores stock exactly once. -
An order cannot be completed if available stock is insufficient.

### 5.6 Purchases

Purchases list: - Purchase number, supplier, date, item count, total
cost, and status.

Create purchase: - Select supplier. - Add product variants and
quantities. - Enter unit purchase cost. - Calculate line totals and
purchase total. - Add optional expenses and notes only if included in
MVP scope.

Statuses: - Draft. - Ordered. - Received. - Cancelled.

Rules: - Draft and Ordered purchases do not increase stock. - Receiving
a purchase increases the relevant variant quantities exactly once. - A
received purchase cannot be received again. - Cancellation after
receiving requires an explicit reversal workflow; do not silently alter
stock.

### 5.7 Suppliers

Supplier fields: - Name. - Company name (optional). - Phone. - Email
(optional). - Address (optional). - Notes (optional).

Supplier details: - Contact information. - Purchase history. - Total
purchase value.

### 5.8 Customers

Customer fields: - Full name. - Phone. - Email (optional). - Address
(optional).

Customer details: - Contact information. - Sales order history. - Total
completed orders and spending.

### 5.9 Reports

Initial reports: - Sales revenue over time. - Completed order count. -
Average order value. - Best-selling products. - Inventory valuation. -
Low-stock and out-of-stock variants. - Purchases by supplier and period.

Filters: - Today. - Last 7 days. - Last 30 days. - Last 90 days. -
Custom date range where practical.

Export: - CSV export for the currently filtered report. - Exported
values must match the active filters.

### 5.10 Settings

Initial settings: - Store profile: name, logo, contact details, address,
currency. - User profile. - Notification preferences where supported.

Later settings: - Team members and roles. - Multiple stores or
branches. - Advanced permissions.

## 6. Key User Journeys

### Journey A: Add a Product

1.  Open Products.
2.  Select Add Product.
3.  Enter product details.
4.  Add variants and starting quantities.
5.  Save.
6.  Confirm the product and its variants appear in Products and
    Inventory.

### Journey B: Receive a Purchase

1.  Open Purchases.
2.  Create a purchase and select a supplier.
3.  Add variants, quantities, and purchase costs.
4.  Save as Draft or Ordered.
5.  Mark the purchase as Received.
6.  Confirm inventory quantities and movement history update.

### Journey C: Complete a Sale

1.  Open Sales Orders.
2.  Create an order and select a customer.
3.  Add variants and quantities.
4.  Review totals and available stock.
5.  Complete the order.
6.  Confirm stock is deducted and related dashboard/report data updates.

### Journey D: Adjust Inventory

1.  Open Inventory.
2.  Select a variant.
3.  Choose increase or decrease.
4.  Enter quantity and reason.
5.  Save.
6.  Confirm the new quantity and movement record.

## 7. Design System

### Visual Direction

-   Light theme.
-   Modern, restrained SaaS interface.
-   White surfaces on a subtle neutral background.
-   Dark neutral text.
-   Indigo or blue primary accent.
-   Semantic colors reserved for statuses and alerts.
-   Consistent spacing, alignment, and typography.
-   Subtle borders and shadows; avoid excessive gradients and
    decoration.

### Layout

-   Desktop-first application shell.
-   Fixed or collapsible sidebar on desktop.
-   Mobile navigation drawer.
-   Topbar with page context, search, notifications, and profile.
-   Content area with consistent maximum width and spacing.
-   Tables should remain readable on smaller screens through responsive
    layouts or controlled horizontal scrolling.

### Components

-   Buttons with clear primary, secondary, destructive, and ghost
    variants.
-   Form fields with labels, help text, validation, and error states.
-   Tables with loading, empty, error, and populated states.
-   Dialogs for short actions; dedicated pages or drawers for complex
    forms.
-   Toasts for action feedback.
-   Badges for statuses.
-   Confirmation dialogs for destructive or stock-affecting actions.
-   Charts with readable labels, tooltips, and accessible summaries.

### Status Semantics

-   In Stock: neutral/success.
-   Low Stock: warning.
-   Out of Stock: destructive.
-   Completed/Received: success.
-   Pending/Ordered: warning or neutral.
-   Cancelled: muted.

Do not rely on color alone; include text labels and icons where useful.

## 8. Accessibility and Responsiveness

-   Use semantic headings, labels, buttons, and table structures.
-   Ensure keyboard navigation and visible focus states.
-   Provide accessible names for icon-only controls.
-   Maintain sufficient text and control contrast.
-   Associate validation messages with their fields.
-   Support desktop, tablet, and mobile layouts.
-   Keep critical actions reachable on narrow screens.
-   Respect reduced-motion preferences.

## 9. Content and Localization

-   Initial interface language: English.
-   Initial store scenario: Egyptian clothing retailer.
-   Currency: EGP.
-   Format monetary values consistently.
-   Keep user-facing terminology clear and consistent.
-   Design the data model so Arabic localization and right-to-left
    layout can be added later without redesigning the application.

## 10. Out of Scope for the Initial MVP

Unless explicitly approved later: - Customer-facing ecommerce
storefront. - Online payment gateway. - Accounting ledger and tax
filing. - Payroll and HR. - Barcode hardware integrations. - Shipping
and courier integrations. - Multi-branch stock transfers. - AI
forecasting or recommendations. - Native mobile applications. - Complex
enterprise approval workflows.
