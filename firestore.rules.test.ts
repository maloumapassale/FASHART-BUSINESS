/**
 * Adversarial Security Rules Specification Tests (Dirty Dozen)
 * Run against Firebase Rules Emulator when available.
 */
export const dirtyDozenPayloads = [
  {
    name: '1. Shadow Field Injection on Post Create',
    path: '/posts/post_shadow_1',
    op: 'create',
    payload: { isVerified: true, caption: 'Shadow test' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Identity Spoofing on Post Create',
    path: '/posts/post_spoof_1',
    op: 'create',
    payload: { authorId: 'other_user_uid', caption: 'Spoof' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Counter Pre-Inflation on Post Create',
    path: '/posts/post_inflate_1',
    op: 'create',
    payload: { likesCount: 9999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Non-Fashion Category Bypass',
    path: '/posts/post_nonfashion_1',
    op: 'create',
    payload: { category: 'Gaming' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Timestamp Forgery',
    path: '/posts/post_time_1',
    op: 'create',
    payload: { createdAt: new Date('2020-01-01T00:00:00Z') },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Unverified Email Write',
    path: '/posts/post_unverified_1',
    op: 'create',
    auth: { uid: 'u1', token: { email_verified: false } },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. ID Poisoning (>128 chars)',
    path: `/posts/${'a'.repeat(140)}`,
    op: 'create',
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Cross-User PII Read',
    path: '/users/userB',
    op: 'get',
    auth: { uid: 'userA' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Unauthorized Post Caption Edit',
    path: '/posts/post_owner_A',
    op: 'update',
    auth: { uid: 'userB', token: { email_verified: true } },
    payload: { caption: 'Hijacked caption' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Non-Atomic Like Inflation',
    path: '/posts/post_owner_A',
    op: 'update',
    payload: { likesCount: 500 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Orphaned Comment on Nonexistent Post',
    path: '/posts/missing_post/comments/c1',
    op: 'create',
    payload: { postId: 'missing_post', text: 'Orphan' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Blanket List Scraping on Private Users',
    path: '/users',
    op: 'list',
    auth: { uid: 'userA' },
    expected: 'PERMISSION_DENIED',
  },
];
