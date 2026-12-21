# Verifiable Delay Functions

## What It Is

This demo pairs **repeated modular squaring** to compute `y = x^(2^T) mod N` with the
**Wesolowski short proof**. Its ordinary evaluator takes T chained squarings. A deployment's
sequentiality claim depends on the repeated-squaring assumption for its group and input
distribution. This 512-bit classroom modulus has public factors. The ordinary evaluator and
verifier ignore them, and the fixture has no production security rating.

The page counts three kinds of mod-N work separately. The prover count measures raising
`x` to the integer quotient ⌊2^T/ℓ⌋. The verifier count measures the proof identity. The
challenge width bounds that identity's mod-N count, which can exceed evaluation at short
delays and fall below it at longer delays. The counts exclude transcript hashing,
probable-prime selection, modular arithmetic modulo ℓ and elapsed time.

The sample uses a 128-bit probable-prime challenge. Under the stated protocol and group
assumptions, [Boneh, Bünz and Fisch, §3.2](https://doi.org/10.62056/av7tudhdj) give an
upper bound of roughly 2^64 on attack work at that width. This estimate belongs to the
construction analyzed in the paper. For group setup and the proof, see
[Wesolowski, §§3–4](https://doi.org/10.1007/s00145-020-09364-x).

## When to Use It

- **Decentralized randomness beacons** — applied to input many parties generated together,
  the delay blunts grinding and last-revealer advantage; unbiasability still needs the
  surrounding commit-and-combine protocol.
- **Blockchain leader election / consensus** — helps derive the next proposer from a seed no
  participant could predict in time to bias, with a proof every node verifies cheaply — one
  component inside a larger protocol of seed generation, eligibility rules and consensus.
- **Fair lotteries and sealed-bid auctions** — commit first, then reveal a verifiably-delayed
  outcome that was fixed before anyone could react to it.
- **Anti front-running in decentralized systems** — enforce a mandatory, publicly-checkable
  delay before transactions are ordered or revealed.
- **When NOT to use it:** to keep a secret or send a message into the future — that is a
  *time-lock puzzle*, which has the delay but no fast public proof. A VDF's point is public
  verifiability, not confidentiality; if you only need privacy, you do not need a VDF.

## Live Demo

**https://systemslibrarian.github.io/crypto-lab-vdf/**

Choose an input `x` and a difficulty `T` (the number of sequential squaring steps), then watch
the exact squaring count advance — including a control that *simulates* splitting the same `x`
and `T` across four "workers" (real arithmetic, one thread, no Web Workers and no timing):
chained, they still spend every one of the T squarings and reproduce `y` exactly; started
together, their critical path is a quarter as deep and they land on a *different* number,
which is why this particular parallel strategy fails. Verify checks the short proof and
compares the counted identity operations with the evaluation count at the selected T.
Tamper buttons flip a bit of the output or
proof so you can see verification fail-closed. A clearly-labeled "reveal the trapdoor" section
shows how knowing `N`'s secret factors turns the delay from linear in `T` into a constant —
exactly what a VDF assumes no one can do. There is no encryption/decryption here; the
operation is evaluate-and-verify.

## How to Run Locally

```bash
git clone https://github.com/systemslibrarian/crypto-lab-vdf
cd crypto-lab-vdf
npm install
npm run dev
```

No environment variables are required. Run `npm test` for the cryptographic test suite, and
`npm run test:e2e` for the browser suites: `e2e/a11y.spec.ts` (WCAG A/AA in both themes) and
`e2e/claims.spec.ts`, which drives the built page and checks every on-screen claim against
values the page computed — the step count the difficulty control asked for, the eval/verify
cost tiles stating the direction their own two numbers show at five difficulties spanning
both regimes, the trapdoor headline stating the speed its own two op counts show at both ends
of the slider, both tamper paths reaching a rejection that names its cause, a pre-check
rejection printing no cost comparison at all, the four-worker exhibit's own arithmetic and its
zero Web Worker constructions, and every result retiring when its input changes — including
mid-run. Both claims suites are deployment gates. Any
uncaught page exception fails the run.

## Part of the Crypto-Lab Suite

> One of the live browser demos at
> [systemslibrarian.github.io/crypto-lab](https://systemslibrarian.github.io/crypto-lab/)
> — spanning Atbash (600 BCE) through NIST FIPS 203/204/205 (2024).

---

*"Whether you eat or drink, or whatever you do, do all to the glory of God." — 1 Corinthians 10:31*

## Further reading

<!-- BEGIN GENERATED FURTHER READING -->

- **Wesolowski construction.** Benjamin Wesolowski. Efficient Verifiable Delay Functions. Journal of Cryptology, 2020, pp. 2113-2147. [doi:10.1007/s00145-020-09364-x](https://doi.org/10.1007/s00145-020-09364-x). The 2020 journal edition of the short-proof construction named by the lab.
- **VDF construction overview.** Dan Boneh, Benedikt Bünz, Ben Fisch. A Survey of Two Verifiable Delay Functions Using Proof of Exponentiation. IACR Communications in Cryptology, 2024. [doi:10.62056/av7tudhdj](https://doi.org/10.62056/av7tudhdj). Published overview of two VDF constructions using proofs of exponentiation, also linked in the lab’s existing references.

<!-- END GENERATED FURTHER READING -->

The page and this list share `src/reading.json`. Run `npm run reading:write` in the application directory after editing it; the build runs `npm run reading:check`. [The verification record](docs/doi-verification.json) records bibliographic metadata and editions. Existing cryptographic code and dated research claims are unchanged.
