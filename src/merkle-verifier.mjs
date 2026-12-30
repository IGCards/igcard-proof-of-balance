import crypto from 'node:crypto';

export function buildLeafPayload({
  accountUid,
  availableCreditsMils,
  frozenBonusMils,
  ledgerNetMils
}) {
  if (!/^[0-9a-f]{16}$/i.test(accountUid)) {
    throw new Error('accountUid must be a 16-char HMAC-masked hex identifier');
  }
  return `IGCARD-MERKLE-LEAF-V1|ACCT_UID:${accountUid.toLowerCase()}|AVAIL_MILS:${availableCreditsMils}|FROZEN_MILS:${frozenBonusMils}|LEDGER_NET_MILS:${ledgerNetMils}`;
}

export function sha256Bytes(buf) {
  return crypto.createHash('sha256').update(buf).digest();
}

export function verifyMerkleInclusion({
  accountUid,
  availableCreditsMils,
  frozenBonusMils,
  ledgerNetMils,
  siblings,
  expectedMerkleRoot
}) {
  const leafPayload = buildLeafPayload({
    accountUid,
    availableCreditsMils,
    frozenBonusMils,
    ledgerNetMils
  });
  let current = sha256Bytes(Buffer.from(leafPayload, 'utf8'));
  const leafSha256 = current.toString('hex');

  for (const step of siblings || []) {
    const sib = Buffer.from(step.hash.replace(/^0x/, ''), 'hex');
    if (sib.length !== 32) {
      throw new Error('Each sibling hash must be 32 bytes (64 hex characters)');
    }
    if (step.position === 'left') {
      current = sha256Bytes(Buffer.concat([sib, current]));
    } else if (step.position === 'right') {
      current = sha256Bytes(Buffer.concat([current, sib]));
    } else {
      throw new Error(`Invalid sibling position: ${step.position}`);
    }
  }

  const computedRoot = '0x' + current.toString('hex');
  const cleanExpected = '0x' + expectedMerkleRoot.replace(/^0x/, '').toLowerCase();
  const doubleEntryReconciled = BigInt(availableCreditsMils) === BigInt(ledgerNetMils);

  return {
    included: computedRoot === cleanExpected,
    doubleEntryReconciled,
    leafPayload,
    leafSha256,
    computedRoot,
    expectedMerkleRoot: cleanExpected
  };
}
