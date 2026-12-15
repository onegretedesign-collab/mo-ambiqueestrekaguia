# Security Specification - Moçambique Estrela Guia

## 1. Data Invariants
- **Comments (`/comments/{commentId}`)**:
  - `text`: string, 1–500 chars.
  - `authorName`: string, 1–100 chars.
  - `createdAt`: must equal `request.time`.
  - `userId`: optional; if present and non-null, must match `request.auth.uid`.
  - Strict keys allowlist: `['text', 'authorName', 'createdAt', 'userId']`.
- **Events (`/events/{eventId}`)**:
  - Publicly readable (`allow get, list: if true`).
  - Write-only for verified admins (`isAdmin()`).
- **Transparency Documents (`/transparency_documents/{docId}`)**:
  - Publicly readable (`allow get, list: if true`) so every visitor on any device sees the latest published transparency documents in real time.
  - Create, update, and delete restricted strictly to verified admins (`isAdmin()`), requiring `request.auth.token.email_verified == true` and either the bootstrapped admin email (`onegretedesign@gmail.com`) or membership in `/admins/{uid}`.
  - `id`: string matching `docId` and `^[a-zA-Z0-9_\-]+$` (1–128 chars).
  - `name`: string, 1–200 chars.
  - `desc`: string, 0–1000 chars.
  - `tag`: string, 0–80 chars.
  - `link`: string, 1–2048 chars (prevents base64 blob abuse / denial-of-wallet).
  - `backupLink`: optional string, 0–2048 chars.
  - `isCustom`: optional boolean.
  - `order`: number, `0 <= order <= 10000`.
  - `updatedAt`: must equal `request.time`.
  - `updatedBy`: must equal `request.auth.uid`.
  - Strict keys allowlist on create (`hasAll` + `hasOnly`) and `affectedKeys().hasOnly(...)` on update; `id` is immutable on update.
- **Admins (`/admins/{adminId}`)**:
  - Self-read only (`isSignedIn() && request.auth.uid == adminId`).
  - Client writes denied (`allow write: if false`).

## 2. The "Dirty Dozen" Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated user attempting to create a `/transparency_documents/{docId}` entry.
2. Signed-in non-admin user attempting to update or delete a `/transparency_documents/{docId}` entry.
3. Admin email spoof attempt where `request.auth.token.email == 'onegretedesign@gmail.com'` but `request.auth.token.email_verified == false`.
4. Shadow update on `/transparency_documents/{docId}` injecting an undeclared field (`isApproved: true`).
5. Value poisoning on `/transparency_documents/{docId}` with a 1MB base64 `data:` string in `link` (> 2048 chars).
6. Identity spoofing setting `updatedBy` to another UID instead of `request.auth.uid`.
7. Timestamp spoofing setting `updatedAt` to a client-provided timestamp instead of `request.time`.
8. Document ID poisoning using invalid characters or >128 chars in `{docId}`, or mismatched `data.id != docId`.
9. Comment with 1MB `text` or missing `authorName`.
10. Comment with extra shadow field (`role: "admin"`).
11. Non-admin trying to modify `/events/{eventId}` or self-assign admin in `/admins/{uid}`.
12. Attempting to mutate immutable `id` field on `/transparency_documents/{docId}` during `update`.
