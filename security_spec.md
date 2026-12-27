# Security Specification — AURA DIGITAL Firestore Backend

## 1. Data Invariants
1. A document in `/inquiries/{inquiryId}` MUST match `^[a-zA-Z0-9_\-]+$` for `inquiryId` (max 128 chars).
2. Public visitors may ONLY `create` new inquiries. They may NEVER `get`, `list`, `update`, or `delete` any inquiry document (PII isolation: names, emails, and project briefs are never exposed to unauthenticated or non-admin users).
3. On `create`, `status` MUST equal `'new'`, `createdAt == request.time`, and `updatedAt == request.time`.
4. Only the strict allowed key set (`name`, `email`, `service`, `budget`, `description`, `status`, `createdAt`, `updatedAt`, plus optional `sourcePackage`) is accepted on `create`.
5. Only a verified studio owner (`request.auth != null && request.auth.token.email_verified == true && (request.auth.token.email == 'qatadah1715@gmail.com' || exists(/databases/$(database)/documents/admins/$(request.auth.uid)))`) may `get`, `list`, `update`, or `delete` inquiries.
6. On `update`, only `status` and `updatedAt` may change (`affectedKeys().hasOnly(['status', 'updatedAt'])`); all submitted client fields and `createdAt` are immutable.
7. `/admins/{userId}` is strictly read-only to self and never client-writable.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated `list` on `/inquiries`.
2. Unauthenticated `get` on `/inquiries/inq_valid_01`.
3. Non-admin authenticated user `list` on `/inquiries`.
4. Spoofed admin email with `email_verified: false` attempting `list` on `/inquiries`.
5. Create inquiry with shadow field `{ ..., "isAdmin": true }`.
6. Create inquiry with pre-set status `{ ..., "status": "quoted" }`.
7. Create inquiry with forged client timestamp `{ ..., "createdAt": "2020-01-01T00:00:00Z" }`.
8. Create inquiry with invalid ID `/inquiries/../../evil$id` or 200-char ID.
9. Create inquiry with oversized `description` (> 2500 chars).
10. Create inquiry with invalid `service` enum (`"Free Hacked Service"`).
11. Admin `update` attempting to mutate client `email` or `description`.
12. Any client attempting `create` or `update` on `/admins/{uid}`.

## 3. Red Team Audit Summary
- Shadow Update Test: Blocked via `keys().hasOnly(...)` on create and `affectedKeys().hasOnly(['status', 'updatedAt'])` on update.
- Email Spoofing Test: Blocked via mandatory `request.auth.token.email_verified == true`.
- PII Blanket Test: Blocked — zero `get`/`list` access for anyone except `isAdmin()`.
- Query Trust Test: `allow list: if isAdmin();` enforces role server-side; client queries are bounded with `limit(50)`.
- Value Poisoning Test: `isValidInquiryUpdate()` wraps the entire `allow update` block and validates types, enums, and server timestamps.
- ID Poisoning Test: `isValidId(inquiryId)` applied to all single-document ops (`get`, `create`, `update`, `delete`).
