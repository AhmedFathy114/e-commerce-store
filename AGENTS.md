# AGENTS.md --- Stockly

## 1. Project Context

Stockly is an internal inventory and business management SaaS for small
retail stores. The initial demo business is an Egyptian clothing store
named Ahmed Store.

The product manages: - Products and variants. - Categories. - Inventory
and stock movements. - Sales orders. - Purchases. - Suppliers. -
Customers. - Reports. - Store settings.

Stockly is not an ecommerce storefront.

Read `design.md` for UI/UX requirements and `plan.md` for scope,
architecture, data rules, and delivery phases before making substantial
changes.

## 2. Working Rules

-   Inspect the existing codebase before editing.
-   Preserve established project conventions unless there is a clear
    reason to change them.
-   Implement only the requested scope.
-   Do not silently add features, dependencies, integrations, or
    architectural layers.
-   Ask before making changes that affect database structure,
    authentication, permissions, deployment, or core business rules.
-   Do not claim a feature is complete unless it works and has been
    verified.
-   Prefer small, reviewable changes over large rewrites.
-   Keep the implementation understandable for a developer learning the
    codebase.

## 3. Code Quality

-   Use TypeScript and strict types where the project is configured for
    it.
-   Avoid `any`; use a safe type or explain why an exception is
    necessary.
-   Keep components focused and reusable.
-   Separate UI, data access, validation, and business logic.
-   Keep feature-specific code inside its feature where practical.
-   Avoid duplicated business rules.
-   Use clear, consistent naming.
-   Handle loading, empty, success, and error states.
-   Do not leave dead buttons, fake links, or unfinished interactions
    without clearly marking them.
-   Remove unused imports and debug output before finishing.
-   Keep comments minimal. Add a short comment only when the reason or
    behavior is not obvious.

## 4. Frontend Rules

-   Use the existing frontend stack and conventions.
-   Use React components for UI and React Router for navigation when
    configured.
-   Use TanStack Query for remote/server state.
-   Keep transient UI state local.
-   Keep data access in feature services or the established service
    layer.
-   Use React Hook Form and Zod when already adopted for forms and
    validation.
-   Reuse design-system components.
-   Keep layouts responsive and keyboard accessible.
-   Do not put database credentials or privileged keys in browser code.
-   Do not duplicate server data in unrelated page-level constants.

## 5. Data and Backend Rules

-   PostgreSQL is the intended relational database.
-   Supabase is the initial database, authentication, and file-storage
    platform where configured.
-   The later API direction is Node.js, Express, TypeScript, and Prisma.
-   Do not introduce another database without approval.
-   Keep store-owned records scoped to their store.
-   Use foreign keys, constraints, and indexes for relational integrity.
-   Use precise decimal types for monetary values.
-   Validate all external input at trusted boundaries.
-   Never trust client-supplied prices, roles, store ownership, or stock
    balances without server-side validation.
-   Never expose Supabase service-role credentials to the client.
-   Enforce authorization in backend policies or API middleware, not
    only in the UI.

## 6. Critical Inventory Rules

These rules must never be broken:

-   Track stock per product variant.
-   A product without selectable variants must still have a default
    inventory variant.
-   Never allow negative stock.
-   Pending sales orders do not change stock in the initial MVP.
-   Completing a sales order deducts stock exactly once.
-   Cancelling a completed sales order restores stock exactly once.
-   Draft and Ordered purchases do not change stock.
-   Receiving a purchase increases stock exactly once.
-   Every stock change creates an inventory movement.
-   Balance changes and movement records must be atomic.
-   Do not edit or delete historical inventory movements to correct a
    mistake; use a compensating movement.
-   Validate that every transaction item belongs to the same store as
    the transaction.

Use database transactions and concurrency-safe stock updates for
stock-changing backend operations.

## 7. Transaction State Changes

-   Use explicit operations for completing, cancelling, and receiving
    transactions.
-   Do not allow arbitrary client-side status changes to trigger stock
    mutations.
-   Make stock-changing operations idempotent.
-   Reject invalid state transitions with clear errors.
-   Preserve transaction history.

## 8. UI and UX Rules

-   Follow the visual system in `design.md`.
-   Keep navigation and page patterns consistent.
-   Use clear labels and actionable feedback.
-   Provide confirmation for destructive or stock-affecting actions.
-   Do not rely on color alone to communicate status.
-   Include responsive behavior for desktop, tablet, and mobile.
-   Ensure forms have labels, validation messages, and accessible focus
    states.
-   Use EGP consistently for the initial store scenario.

## 9. Testing Requirements

For every relevant change: - Add or update unit tests for calculations
and business rules. - Add integration tests for database and transaction
behavior. - Test error and edge cases, not only the happy path. - Verify
stock is not duplicated or lost after repeated actions. - Verify store
isolation and authorization for protected data. - Run the relevant test
suite and type checks. - Report any checks that could not be run.

Critical scenarios: - Receive a purchase once; repeated receive must not
add stock again. - Complete a sale once; repeated completion must not
deduct stock again. - Insufficient stock must block completion. -
Cancelling a completed order must restore stock once. - Every adjustment
must create a movement. - Refreshing the app must preserve persisted
data.

## 10. Security and Secrets

-   Keep secrets in environment variables.
-   Never commit `.env` files or credentials.
-   Maintain `.env.example` with placeholder values only.
-   Do not weaken RLS or authorization to make a feature work.
-   Validate uploaded file types and sizes.
-   Avoid returning sensitive implementation details in user-facing
    errors.
-   Do not change production data or deploy without explicit approval.

## 11. Git and Change Management

-   Do not overwrite unrelated user changes.
-   Do not run destructive commands without approval.
-   Keep changes scoped to the task.
-   Do not create commits, push branches, or deploy unless requested.
-   Summarize files changed and important decisions after
    implementation.
-   List tests and checks performed, including failures.

## 12. Completion Report

At the end of each task, report: 1. What changed. 2. Important
implementation details. 3. Files created or modified. 4. Tests and
checks run. 5. Known limitations or follow-up work.

Do not mark incomplete work as complete.
