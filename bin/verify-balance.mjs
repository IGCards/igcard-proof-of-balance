#!/usr/bin/env node
import fs from 'node:fs';
import { verifyMerkleInclusion } from '../src/merkle-verifier.mjs';

const file = process.argv[2];
if (!file) {
  console.error('Usage: igcard-verify-balance <balance-proof.json>');
  process.exit(1);
}
const doc = JSON.parse(fs.readFileSync(file, 'utf8'));
const res = verifyMerkleInclusion(doc);
console.log(JSON.stringify(res, null, 2));
if (!res.included) process.exitCode = 1;
