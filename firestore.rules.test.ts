/**
 * Security Rule Verification Checklist (Phase 0 TDD)
 * Evaluates the Dirty Dozen payloads against firestore.rules invariants.
 */

export const DIRTY_DOZEN_CASES = [
  { name: 'Shadow Field Injection on Profile', collection: 'users/u1', expect: 'PERMISSION_DENIED' },
  { name: 'Identity Spoofing on Post', collection: 'posts/p1', expect: 'PERMISSION_DENIED' },
  { name: 'PII Read Leak', collection: 'users/victim/private/info', expect: 'PERMISSION_DENIED' },
  { name: 'ID Poisoning', collection: 'posts/bad id space', expect: 'PERMISSION_DENIED' },
  { name: 'Unbounded String / Denial of Wallet', collection: 'posts/p2', expect: 'PERMISSION_DENIED' },
  { name: 'Timestamp Spoofing', collection: 'posts/p3', expect: 'PERMISSION_DENIED' },
  { name: 'Immutable Author Tampering', collection: 'posts/p1', expect: 'PERMISSION_DENIED' },
  { name: 'Notification Scraping', collection: 'notifications', expect: 'PERMISSION_DENIED' },
  { name: 'Fake Order Injection', collection: 'orders/o1', expect: 'PERMISSION_DENIED' },
  { name: 'Orphaned Comment Write', collection: 'posts/missing/comments/c1', expect: 'PERMISSION_DENIED' },
  { name: 'Counter Manipulation Attack', collection: 'posts/p1', expect: 'PERMISSION_DENIED' },
  { name: 'Unverified Email Write', collection: 'stories/s1', expect: 'PERMISSION_DENIED' },
] as const;
