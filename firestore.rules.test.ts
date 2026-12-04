/**
 * Adversarial "Dirty Dozen" Payload Fixtures for Firestore Security Rules verification.
 * Mirrors the invariants defined in security_spec.md and firestore.rules.
 */

export interface AdversarialTestCase {
  name: string;
  collection: 'scouts_roster' | 'scouts_private';
  operation: 'create' | 'update' | 'get' | 'list';
  payload: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_PAYLOADS: AdversarialTestCase[] = [
  {
    name: '01_identity_spoofing_ownerUid',
    collection: 'scouts_roster',
    operation: 'create',
    payload: { id: 'scout_01', ownerUid: 'victim_uid_999', rank: 'شبل', status: 'قيد المراجعة' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    name: '02_self_approval_escalation',
    collection: 'scouts_roster',
    operation: 'create',
    payload: { id: 'scout_02', ownerUid: 'attacker_uid', rank: 'قائد', status: 'مصادق عليه' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    name: '03_shadow_field_injection',
    collection: 'scouts_roster',
    operation: 'create',
    payload: { id: 'scout_03', ownerUid: 'attacker_uid', isVerifiedAdmin: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    name: '04_orphaned_roster_without_private_batch',
    collection: 'scouts_roster',
    operation: 'create',
    payload: { id: 'scout_orphan', ownerUid: 'attacker_uid', missingPrivateDoc: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    name: '05_path_id_poisoning_length',
    collection: 'scouts_roster',
    operation: 'create',
    payload: { id: 'x'.repeat(250) },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    name: '06_invalid_rank_enum',
    collection: 'scouts_roster',
    operation: 'create',
    payload: { id: 'scout_06', rank: 'مشرف عام' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    name: '07_client_timestamp_forgery',
    collection: 'scouts_roster',
    operation: 'create',
    payload: { id: 'scout_07', createdAt: '2020-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    name: '08_immutable_owner_mutation',
    collection: 'scouts_roster',
    operation: 'update',
    payload: { ownerUid: 'another_uid' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    name: '09_terminal_status_modification_by_non_admin',
    collection: 'scouts_roster',
    operation: 'update',
    payload: { fullName: 'Modified After Approval', existingStatus: 'مصادق عليه' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    name: '10_pii_cross_user_read',
    collection: 'scouts_private',
    operation: 'get',
    payload: { scoutId: 'victim_scout_id' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    name: '11_unverified_admin_email_spoof',
    collection: 'scouts_roster',
    operation: 'update',
    payload: { email: 'zmeddour75@gmail.com', email_verified: false, status: 'مصادق عليه' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    name: '12_blanket_private_list_query',
    collection: 'scouts_private',
    operation: 'list',
    payload: { whereOwnerUidOmitted: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
];
