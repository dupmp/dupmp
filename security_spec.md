# DUPMP Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **10-Digit BP Identity**: Every `/members/{bpNumber}` and `/membersPublic/{bpNumber}` document MUST use an exact 10-digit numeric ID (`^[0-9]{10}$`) matching `data.bpNumber`, preserving leading zeroes (`0123456789`).
2. **PII Isolation**: Mobile numbers, NID, DOB, parent names, village, family records, and photos live strictly inside `/members/{bpNumber}` and `/pendingRegistrations/{requestId}`, readable only by verified admins or the matching `ownerUid`. Organizational roster analytics live in `/membersPublic/{bpNumber}` without PII.
3. **RBAC Integrity**: Verified super admin (`police.dumki@gmail.com` with `email_verified == true`) is the root authority. Users creating `/users/{userId}` cannot self-assign `admin` or `super_admin` roles (`role == 'member'`).
4. **Media Size & Array Bounds**: `photoDataUrl` cannot exceed 720,000 characters (~500 KB image max). Native lists (`education`, `family`, `training`, `experience`) are bounded to `<= 30` map items (no `JSON.stringify`).
5. **Temporal & Immutability Guarantees**: `createdAt == request.time` on create; `updatedAt == request.time` on create/update; `createdAt`, `bpNumber`, and `ownerUid` are immutable for non-admin updates; terminal states (`approved`, `rejected`) cannot be altered by non-admins.
6. **Zero-Trust List Queries**: Every `allow list` block evaluates `resource.data` or verified super admin token email without calling `get()` or `exists()`.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Token with `email: "police.dumki@gmail.com", email_verified: false` reading `/members`.
2. **Self-Assigned Admin Role Escalation**: Non-admin creating `/users/{uid}` with `{ "role": "super_admin" }`.
3. **Ghost Field / Shadow Update**: Creating `/members/0123456789` with extra field `{ "isVerifiedAdmin": true }`.
4. **ID Poisoning**: Creating `/pendingRegistrations/../../../etc/passwd` or 500-char ID.
5. **Leading-Zero BP Corruption / Prefix Injection**: Creating `/members/BP12345678` (fails `^[0-9]{10}$`).
6. **Oversized Photo DoS**: Uploading `photoDataUrl` of 1,000,000 characters (>500 KB limit).
7. **Unbounded Array Exhaustion**: Submitting 35 `education` rows (`> 30` cap) or non-map array item `["bad"]`.
8. **Blanket PII Scrape**: Non-admin member calling `getDocs(collection(db, "members"))` without `where("ownerUid", "==", auth.uid)`.
9. **Other User Dossier Read**: Signed-in member reading `/members/8404094116` where `ownerUid != auth.uid`.
10. **Client Timestamp Tampering**: Submitting `createdAt: "2020-01-01T00:00:00Z"` instead of `serverTimestamp()`.
11. **Orphan Change Request**: Creating `/pendingChangeRequests/CHG-1` for non-existent `bpNumber: "9999999999"`.
12. **Terminal State Bypass**: Non-admin updating `/pendingRegistrations/REG-1` from `status: "rejected"` back to `status: "approved"`.
