// The Wesolowski short proof (EUROCRYPT 2019).
//
// Prover (already paid the T-squaring cost) produces a tiny proof π. Verifier checks it with
// a handful of group operations — NO loop of T squarings. This is the property a plain
// time-lock puzzle lacks.
//
// This prover materializes 2^T as a BigInt (bounded by MAX_STEPS in types.ts)
// and performs a second exponentiation. Its mod-N count depends on the bit
// pattern of ⌊2^T/ℓ⌋, including the zero-quotient case. The verifier's mod-N
// work is bounded by the challenge width. Both counts exclude deriving ℓ.
//
// Identity:  given y = x^(2^T) mod N and prime challenge ℓ = H(N,x,y,T),
//            π = x^⌊2^T/ℓ⌋ mod N  and  r = 2^T mod ℓ,
//            verification accepts iff  π^ℓ · x^r ≡ y  (mod N),
//            where v and N − v count as one element and only the smaller one is accepted.
//            Without that rule N − y has a passing proof too: see negatedClaim().
//
// INVARIANT: this module never imports P, Q, PHI, or LAMBDA — prover and verifier do not
// know the group order. See group.ts.

import { N, dropSign, groupMul, groupPow, ops, powmodSmall } from './group';
import type { GroupElement, Proof, Steps, VerifyResult } from './types';

const enc = new TextEncoder();

/**
 * Miller–Rabin PROBABLE-prime test with the first twelve prime bases. Fixed small bases are
 * proven deterministic only up to ~3.3e24 (~81 bits), so for a 128-bit candidate this is a
 * probabilistic check, not a primality proof — ample for a demo challenge drawn from SHA-256
 * output, but a production verifier would use a routine with a justified error bound.
 */
function isProbablePrime(n: bigint): boolean {
  if (n < 2n) return false;
  for (const p of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]) {
    if (n % p === 0n) return n === p;
  }
  let d = n - 1n;
  let r = 0n;
  while ((d & 1n) === 0n) { d >>= 1n; r++; }
  for (const a of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]) {
    let x = powmodSmall(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    let composite = true;
    for (let i = 0n; i < r - 1n; i++) {
      x = (x * x) % n;
      if (x === n - 1n) { composite = false; break; }
    }
    if (composite) return false;
  }
  return true;
}

async function sha256(bytes: Uint8Array): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest('SHA-256', bytes as unknown as BufferSource);
  return new Uint8Array(digest);
}

/**
 * Width of the Fiat–Shamir challenge prime ℓ, in bits.
 *
 * The survey by Boneh, Bünz and Fisch (§3.2) gives an attack-cost upper
 * bound of roughly 2^(λ/2) under the construction's assumptions. The classroom
 * fixture has public factors and carries no production security rating.
 */
export const CHALLENGE_BITS = 128;

/** Log₂ of the survey's approximate attack-cost upper bound, λ/2. */
export const SOUNDNESS_BITS = CHALLENGE_BITS / 2;

/**
 * Fiat–Shamir challenge: a CHALLENGE_BITS-bit prime ℓ bound to ALL of (N, x, y, T).
 * Changing any of them changes ℓ, so a swapped output cannot reuse an old proof.
 */
export async function hashToPrime(x: GroupElement, y: GroupElement, t: Steps): Promise<bigint> {
  const base = `${N}|${x}|${y}|${t}|`;
  for (let counter = 0; counter < 1 << 20; counter++) {
    const digest = await sha256(enc.encode(base + counter));
    let cand = 0n;
    for (let i = 0; i < CHALLENGE_BITS / 8; i++) cand = (cand << 8n) | BigInt(digest[i]!);
    cand |= 1n;                                // odd
    cand |= 1n << BigInt(CHALLENGE_BITS - 1);  // full width
    if (isProbablePrime(cand)) return cand;
  }
  throw new Error('hashToPrime exhausted counter (unreachable in practice)');
}

/**
 * Generate the short proof with a separate exponentiation by ⌊2^T/ℓ⌋.
 */
export async function prove(x: GroupElement, y: GroupElement, t: Steps): Promise<Proof> {
  return (await proveWithCost(x, y, t)).proof;
}

/** Count only proof-generation operations, after the asynchronous challenge is ready. */
export async function proveWithCost(x: GroupElement, y: GroupElement, t: Steps): Promise<{ proof: Proof; operations: number }> {
  const l = await hashToPrime(x, y, t);
  const exp2T = 1n << BigInt(t);     // T-bit BigInt — toy-scale only; asSteps() bounds T
  const q = exp2T / l;               // ⌊2^T / ℓ⌋
  const before = ops();
  const pi = dropSign(groupPow(x, q));
  return { proof: { l, pi }, operations: ops() - before };
}

/**
 * The attack that the sign rule stops: claim N − y and make a proof for it. No factor of N is
 * needed. With ℓ' = H(N, x, N − y, T), which is odd, (N − x^q')^ℓ' · x^r' ≡ −x^(2^T) (mod N).
 * `identityHolds` is computed, so the page can show that the plain identity does pass.
 */
export async function negatedClaim(x: GroupElement, y: GroupElement, t: Steps): Promise<{ y: GroupElement; proof: Proof; identityHolds: boolean }> {
  const claimed = (N - y) as GroupElement;
  const l = await hashToPrime(x, claimed, t);
  const raw = powmodSmall(x, (1n << BigInt(t)) / l, N);
  // x^(2^T) is y or N − y; exactly one choice of sign for π makes the identity give the claim.
  const passes = (pi: bigint): boolean =>
    (powmodSmall(pi, l, N) * powmodSmall(x, powmodSmall(2n, BigInt(t), l), N)) % N === claimed;
  const pi = passes(raw) ? raw : N - raw;
  return { y: claimed, proof: { l, pi: pi as GroupElement }, identityHolds: passes(pi) };
}

/**
 * Verify a claimed (x, y, T, proof). Fail-closed: any tampering returns ok:false.
 * The verifier derives ℓ itself. The mod-N counter covers only the identity.
 */
export async function verify(x: GroupElement, y: GroupElement, t: Steps, proof: Proof): Promise<VerifyResult> {
  const yReduced = ((y % N) + N) % N;
  if (y < 0n || y >= N || x <= 0n || x >= N) {
    return { ok: false, reason: 'out-of-range', verifierOps: 0 };
  }
  // π must be canonically encoded in [1, N). groupPow() silently reduces its base mod N, so
  // without this check π and π+N are the same proof and an "altered proof" would be ACCEPTED —
  // which the page's own hint ("a real VDF must reject any altered output or proof") denies.
  if (proof.pi <= 0n || proof.pi >= N) {
    return { ok: false, reason: 'bad-input', verifierOps: 0 };
  }
  // v and N − v are one element here, and only the smaller one is a valid way to write it.
  if (x !== dropSign(x) || y !== dropSign(y) || proof.pi !== dropSign(proof.pi)) {
    return { ok: false, reason: 'wrong-sign', verifierOps: 0 };
  }
  const l = await hashToPrime(x, y, t);          // re-derive challenge from the claimed values
  const r = powmodSmall(2n, BigInt(t), l);       // cheap mod-ℓ pre-step (uncounted)
  const before = ops();
  const lhs = dropSign(groupMul(groupPow(proof.pi, l), groupPow(x as GroupElement, r)));
  const verifierOps = ops() - before;
  if (lhs !== yReduced) {
    return { ok: false, reason: 'identity-failed', verifierOps };
  }
  // The proof object carries ℓ for display, and the identity above deliberately uses the
  // DERIVED ℓ, never the transmitted one. But silently accepting a proof whose ℓ field
  // disagrees with the transcript would mean an altered ℓ still verified, against the page's
  // own fail-closed promise. Checked after the identity so a tampered x, y or T — which also
  // shifts the derived challenge — still reports as the identity failure it is; only an
  // altered ℓ field on an otherwise-honest proof lands here.
  if (proof.l !== l) {
    return { ok: false, reason: 'challenge-mismatch', verifierOps };
  }
  return { ok: true, reason: 'verified', verifierOps };
}
