# Security Specification — MALENA AI

## 1. Data Invariants
1. All PII (`email`) is strictly isolated in `/users/{userId}`, readable and writable only by the authenticated owner (`request.auth.uid == userId`).
2. Public creator metadata lives in `/publicProfiles/{userId}` with `isPublic == true` and contains zero PII.
3. Every `/posts/{postId}` document must have `authorId == request.auth.uid`, valid fashion category (`Haute Couture`, `Streetwear`, `Minimalisme`, `Vintage & Archives`, `Tailoring`, `Accessoires`), strict string bounds, `visibility == 'public'`, initial counters (`likesCount == 0`, `commentsCount == 0`, `savesCount == 0`), and `createdAt == request.time`.
4. Engagement counters on `/posts/{postId}` (`likesCount`, `savesCount`, `commentsCount`) may only increment or decrement by `1` atomically alongside the corresponding subcollection write (`existsAfter` / `!existsAfter`).
5. Comments under `/posts/{postId}/comments/{commentId}` require the parent post to exist (`exists(...)`), `authorId == request.auth.uid`, and `createdAt == request.time`. Global shared comments under `/publicComments/{commentId}` allow verified users (`request.auth.token.email_verified == true`) to comment on any public or curated showcase (`postVisibility == 'public'`, `authorId == request.auth.uid`, `createdAt == request.time`), readable by everyone.
6. All document IDs (`userId`, `postId`, `commentId`, `targetUserId`) must match `^[a-zA-Z0-9_\-]+$` with length `<= 128`.
7. Verified email (`request.auth.token.email_verified == true`) is required for all write operations.

## 2. The "Dirty Dozen" Payloads
1. **Shadow Field Injection on Post Create**: Extra `isVerified: true` field in `posts/{postId}` -> `PERMISSION_DENIED` (`hasOnly` check).
2. **Identity Spoofing on Post Create**: `authorId` set to another user's UID -> `PERMISSION_DENIED`.
3. **Counter Pre-Inflation on Post Create**: `likesCount: 9999` on creation -> `PERMISSION_DENIED`.
4. **Non-Fashion Category Bypass**: `category: "Gaming"` -> `PERMISSION_DENIED`.
5. **Timestamp Forgery**: Client-supplied past `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
6. **Unverified Email Write**: `email_verified: false` attempting to create a post -> `PERMISSION_DENIED`.
7. **ID Poisoning**: Document ID > 128 chars or containing spaces/slashes -> `PERMISSION_DENIED`.
8. **Cross-User PII Read**: Authenticated user A reading `/users/userB` -> `PERMISSION_DENIED`.
9. **Unauthorized Post Caption Edit**: Non-author trying to edit `caption` on someone else's post -> `PERMISSION_DENIED`.
10. **Non-Atomic Like Inflation**: Incrementing `likesCount` by `+10` or without creating `/users/{uid}/likes/{postId}` -> `PERMISSION_DENIED`.
11. **Orphaned Comment**: Creating a comment on a nonexistent `postId` -> `PERMISSION_DENIED`.
12. **Blanket List Scraping on Private Users**: Listing `/users` -> `PERMISSION_DENIED`.
