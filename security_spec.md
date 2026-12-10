# Sultagram Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity & Ownership**: `users/{userId}` can only be created or edited (profile fields) by `request.auth.uid == userId` with verified email.
2. **PII Isolation**: User email and private settings live strictly in `users/{userId}/private/{docId}`, readable and writable only by `request.auth.uid == userId`.
3. **Author Integrity**: `posts`, `stories`, `comments`, `reviews`, and `marketplaceItems` must carry `authorId` / `sellerId` / `reviewerId == request.auth.uid` on creation, and ownership fields are immutable thereafter.
4. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps must equal `request.time`. `createdAt` is immutable on updates.
5. **Strict Key & Size Bounds**: Every write validates exact required/allowed keys (`hasAll` + `hasOnly`), string `.size()` bounds, numeric bounds, and path ID regex `^[a-zA-Z0-9_\-]+$`.
6. **Action-Scoped Updates**: Counter increments (`likesCount`, `commentsCount`, `sharesCount`, `followersCount`, `reviewsCount`) are separated into explicit `affectedKeys().hasOnly(...)` action branches.
7. **Scoped Queries**: Every `allow list` rule evaluates `resource.data` (e.g., `resource.data.visibility == 'public'`, `resource.data.recipientId == request.auth.uid`, `resource.data.buyerId == request.auth.uid`).

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Shadow Field Injection on Profile**: `{ uid: "u1", displayName: "A", ..., isAdmin: true }` -> Blocked by `hasOnly(...)`.
2. **Identity Spoofing on Post**: `{ authorId: "victimUid", caption: "Hi", ... }` while signed in as `attackerUid` -> Blocked by `incoming().authorId == request.auth.uid`.
3. **PII Read Leak**: `get /users/victimUid/private/info` as `attackerUid` -> Blocked by `isOwner(userId)`.
4. **ID Poisoning**: Creating `/posts/invalid id with spaces` or 200-char ID -> Blocked by `isValidId(postId)`.
5. **Unbounded String / Denial of Wallet**: Creating post with 5,000-char caption -> Blocked by `caption.size() <= 1000`.
6. **Timestamp Spoofing**: Creating post with `createdAt: Timestamp(2020-01-01)` -> Blocked by `incoming().createdAt == request.time`.
7. **Immutable Author Tampering**: Updating `posts/p1` to change `authorId` -> Blocked by `affectedKeys().hasOnly(...)` & `incoming().authorId == existing().authorId`.
8. **Notification Scraping**: `list /notifications` without `where('recipientId', '==', uid)` -> Blocked by `resource.data.recipientId == request.auth.uid`.
9. **Fake Order Injection**: Creating `/orders/o1` with `buyerId: "otherUser"` or `status: "refunded"` -> Blocked by `buyerId == request.auth.uid` and enum check `status == 'paid'`.
10. **Orphaned Comment Write**: Creating `/posts/nonExistentPost/comments/c1` -> Blocked by `exists(/databases/$(database)/documents/posts/$(postId))`.
11. **Counter Manipulation Attack**: Updating `posts/p1` to set `likesCount: 999999` in one write -> Blocked by `incoming().likesCount <= existing().likesCount + 1`.
12. **Unverified Email Write**: Any write where `request.auth.token.email_verified != true` -> Blocked by `isVerifiedEmail()`.
