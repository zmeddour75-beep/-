# Security Specification — Algerian Muslim Scouts Portal

## 1. Data Invariants
1. Every `scouts_roster/{scoutId}` entry MUST have a matching `scouts_private/{scoutId}` document created atomically in the same Firestore batch (`existsAfter`).
2. `ownerUid` on creation MUST equal `request.auth.uid` and `request.auth.token.email_verified == true`.
3. `ownerUid`, `id`, `scoutId`, and `createdAt` are immutable after creation.
4. `createdAt` and `updatedAt` MUST equal `request.time`.
5. Non-admin users may only register new members with initial `status == 'قيد المراجعة'` and cannot self-approve (`'مصادق عليه'`).
6. PII fields (`phone`, `email`, `birthDate`, `guardianName`, `notes`) are isolated strictly in `scouts_private/{scoutId}` and readable only by the record owner or verified admin.
7. `rank` MUST strictly belong to `['قائد', 'جوال', 'كشاف متقدم', 'كشاف', 'شبل']`.

## 2. Adversarial Payloads (Dirty Dozen)
1. **Identity Spoofing**: Creating `scouts_roster` with `ownerUid: "other_user_uid"` -> Rejected (`incoming().ownerUid == request.auth.uid`).
2. **Self-Approval Escalation**: Non-admin creating `scouts_roster` with `status: "مصادق عليه"` -> Rejected (`incoming().status == 'قيد المراجعة' || isAdmin()`).
3. **Shadow Field Injection**: Creating `scouts_roster` with extra key `isAdmin: true` -> Rejected (`hasOnly(...)`).
4. **Orphaned Roster Write**: Creating `scouts_roster` without matching `scouts_private` in batch -> Rejected (`existsAfter`).
5. **Path ID Poisoning**: Writing to `scouts_roster/a...2000chars` -> Rejected (`isValidId`).
6. **Invalid Rank Injection**: Creating `scouts_roster` with `rank: "مشرف عام"` -> Rejected (`enum` list check).
7. **Timestamp Forgery**: Sending client `Date.now()` instead of `serverTimestamp()` -> Rejected (`== request.time`).
8. **Immutable Field Mutation**: Updating `createdAt` or `ownerUid` -> Rejected (`incoming().ownerUid == existing().ownerUid`).
9. **Terminal Status Bypass**: Owner modifying a `'مصادق عليه'` approved record -> Rejected (`existing().status != 'مصادق عليه'`).
10. **PII Unauthorized Read**: Signed-in non-owner reading `scouts_private/{otherId}` -> Rejected (`existing().ownerUid == request.auth.uid || isAdmin()`).
11. **Unverified Email Admin Spoof**: Token with admin email and `email_verified: false` -> Rejected (`request.auth.token.email_verified == true`).
12. **Blanket List Query**: Listing `scouts_private` without `ownerUid` filter as non-admin -> Rejected (`existing().ownerUid == request.auth.uid || isEmailAdmin()`).
