import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyMerkleInclusion } from '../src/merkle-verifier.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sample = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'samples', 'mock-balance-proof.json'), 'utf8')
);

test('Valid anonymized Merkle balance proof reconstructs exact root & reconciles ledger', () => {
  const res = verifyMerkleInclusion(sample);
  assert.equal(res.included, true);
  assert.equal(res.doubleEntryReconciled, true);
  assert.equal(res.leafSha256, sample.leafSha256);
});

test('Tampering with available balance by 1 mil invalidates Merkle root', () => {
  const tampered = { ...sample, availableCreditsMils: sample.availableCreditsMils + 1 };
  const res = verifyMerkleInclusion(tampered);
  assert.equal(res.included, false);
});
