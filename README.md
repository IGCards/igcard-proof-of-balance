# IG Card Nigeria — Client-Side Merkle Proof-of-Balance Verifier

Deterministic Binary `SHA-256` **Merkle Balance State Tree** specification, anonymized test vectors, and client-side inclusion verifier for [**IG Card Nigeria (`https://igcards.ng`)**](https://igcards.ng).

---

## 1. Specification Overview

Every time customer wallet balances change on `https://igcards.ng`, the settlement engine computes a Binary `SHA-256` Merkle tree over all registered accounts (sorted lexicographically by HMAC-blinded `ACCT_UID`) and anchors the resulting `MERKLE_ROOT` onto **Coinbase Base Mainnet (`0x737583c7938eD27Af269Cb0d988b41c76171ef15`)**.

### Leaf Formula
```text
Leaf_Payload = "IGCARD-MERKLE-LEAF-V1|ACCT_UID:{16_hex_hmac}|AVAIL_MILS:{int}|FROZEN_MILS:{int}|LEDGER_NET_MILS:{int}"
Leaf_Hash    = SHA256(UTF8(Leaf_Payload))
```
- `1.00 IG Credit = 1,000 mils` (exact integer arithmetic; zero floating-point rounding).
- `ACCT_UID` is a 64-bit (`16` hex character) `HMAC-SHA256` blinded identifier so sibling hashes never leak customer emails, phone numbers, or other users' balances.

### Binary Parent Merge Formula
```text
Parent_Hash = SHA256(Left_32_Bytes || Right_32_Bytes)
```
*(If an interior level has an odd node count, the trailing node is paired with itself: `SHA256(Last || Last)`.)*

---

## 2. Critical Distinction: Liability Inclusion vs. Reserve Audit

To prevent any misunderstanding, we explicitly distinguish three separate concepts:

1. **Customer Balance Liability Inclusion Proof (Covered by This Tool)**: Proves that your specific available IG Credits (`AVAIL_MILS`) and reserved welcome bonus (`FROZEN_MILS`) are included inside the total platform liability state root anchored on Base Mainnet (`GET /api/onchain/ledger`), and reconciles `AVAIL_MILS == LEDGER_NET_MILS`.
2. **Proof of Fiat Bank Reserves (Not Proven by a Merkle Tree Alone)**: A cryptographic Merkle tree over customer balances proves *recorded liabilities*, **not** the amount of Naira cash held inside commercial bank accounts.
3. **Independent Financial Solvency Audit**: A full solvency audit requires an independent licensed accounting firm examining both on-chain liability commitments and off-chain corporate bank statements. Any future third-party financial audit scope will be published separately at [https://igcards.ng/transparency](https://igcards.ng/transparency).

---

## 3. Usage

Authenticated customers can export their personal inclusion proof JSON from their wallet (`GET /api/onchain/my-balance-proof`) and verify it locally offline:

```bash
git clone https://github.com/IGCards/igcard-proof-of-balance.git
cd igcard-proof-of-balance

npm test
node ./bin/verify-balance.mjs ./samples/mock-balance-proof.json
```

## License

Released under the [Apache License 2.0](./LICENSE).
