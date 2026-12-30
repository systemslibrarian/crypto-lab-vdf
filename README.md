# Verifiable Delay Functions

## What It Is

This demo pairs **repeated modular squaring** to compute `y = x^(2^T) mod N` with the
**Wesolowski short proof**. The output is written as the smaller of `y` and `N − y`, because
the lab counts those two as one element (see below). Its ordinary evaluator takes T chained squarings. A deployment's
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

An RSA group contains −1, whose square is 1, and everybody knows it. For an odd challenge ℓ,
`(−1)^ℓ = −1`, so a prover who has `y` can also make a proof for the false output `N − y` that
passes `π^ℓ · x^r ≡ y (mod N)`, without any factor of `N`. The verifier therefore counts `v` and
`N − v` as one element and accepts only the smaller one for `x`, `y` and `π`. Until 30 December
2026 this lab compared the identity modulo `N` alone and accepted that forgery. The page now has a
button that makes it, shows that the plain identity passes, and shows the rejection.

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
proof so you can see verification fail-closed, and a third one claims `N − y` with a proof made for it. A clearly-labeled "reveal the trapdoor" section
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
of the slider, both tamper paths and the `N − y` claim reaching a rejection that names its cause, a pre-check
rejection printing no cost comparison at all, the four-worker exhibit's own arithmetic and its
zero Web Worker constructions, and every result retiring when its input changes — including
mid-run. Both claims suites are deployment gates. Any
uncaught page exception fails the run.

## Part of the Crypto-Lab Suite

> One of the live browser demos at
> [systemslibrarian.github.io/crypto-lab](https://systemslibrarian.github.io/crypto-lab/)
> — spanning Atbash (600 BCE) through NIST FIPS 203/204/205 (2024).

## Further reading

<!-- BEGIN GENERATED FURTHER READING -->

The research papers and specifications behind this lab: where each construction comes from, the attacks and analyses that test it, and the standards it follows. Each note says what that source adds to this lab.

- **Original time-lock puzzle.** Ronald L. Rivest, Adi Shamir, David A. Wagner. Time-lock Puzzles and Timed-release Crypto. MIT Laboratory for Computer Science, technical report MIT/LCS/TR-684, 1996. [MIT/LCS/TR-684 at DSpace@MIT](https://hdl.handle.net/1721.1/149822). Introduces time-lock puzzles for sending information into the future: the delay without a public proof that Exhibits 1 and 4 compare with a VDF.
- **Verifiable delay functions defined.** Dan Boneh, Joseph Bonneau, Benedikt Bünz, Ben Fisch. Verifiable Delay Functions. Advances in Cryptology – CRYPTO 2018, 2018, pp. 757-788. [doi:10.1007/978-3-319-96884-1_25](https://doi.org/10.1007/978-3-319-96884-1_25). Introduces verifiable delay functions, which take a long sequential time to compute even with many parallel processors yet whose outputs can be verified quickly: the two properties Exhibits 2 and 3 measure.
- **Wesolowski construction.** Benjamin Wesolowski. Efficient Verifiable Delay Functions. Journal of Cryptology, 2020, pp. 2113-2147. [doi:10.1007/s00145-020-09364-x](https://doi.org/10.1007/s00145-020-09364-x). The 2020 journal edition of the short-proof construction named by the lab.
- **Pietrzak proof.** Krzysztof Pietrzak. Simple Verifiable Delay Functions. 10th Innovations in Theoretical Computer Science Conference (ITCS 2019), LIPIcs vol. 124, 2019, pp. 60:1-60:15. [doi:10.4230/LIPIcs.ITCS.2019.60](https://doi.org/10.4230/LIPIcs.ITCS.2019.60). Makes the Rivest–Shamir–Wagner puzzle publicly verifiable with a statistically sound proof that y = x^(2^T) mod N, made non-interactive with Fiat–Shamir: the Pietrzak proof that Exhibit 6 sets beside Wesolowski's.
- **VDF construction overview.** Dan Boneh, Benedikt Bünz, Ben Fisch. A Survey of Two Verifiable Delay Functions Using Proof of Exponentiation. IACR Communications in Cryptology, 2024. [doi:10.62056/av7tudhdj](https://doi.org/10.62056/av7tudhdj). Published overview of two VDF constructions using proofs of exponentiation, also linked in the lab’s existing references.
- **Why the group order must stay hidden.** Lior Rotem, Gil Segev, Ido Shahaf. Generic-Group Delay Functions Require Hidden-Order Groups. Advances in Cryptology – EUROCRYPT 2020, 2020, pp. 155-180. [doi:10.1007/978-3-030-45727-3_6](https://doi.org/10.1007/978-3-030-45727-3_6). Shows that delay functions built generically from group operations need a group whose order is hidden, the condition the trapdoor exhibit breaks when the secret factors of N give away the group order and 2^T is reduced modulo it.
- **Repeated squaring and factoring.** Lior Rotem, Gil Segev. Generically Speeding-Up Repeated Squaring Is Equivalent to Factoring: Sharp Thresholds for All Generic-Ring Delay Functions. Advances in Cryptology – CRYPTO 2020, 2020, pp. 481-509. [doi:10.1007/978-3-030-56877-1_17](https://doi.org/10.1007/978-3-030-56877-1_17). Proves that speeding up repeated squaring with generic-ring algorithms is equivalent to factoring the modulus, which ties the delay of Exhibit 2 to the factorization the trapdoor exhibit uses to skip it.
- **Cryptanalysis of algebraic VDFs.** Alex Biryukov, Ben Fisch, Gottfried Herold, Dmitry Khovratovich, Gaëtan Leurent, María Naya-Plasencia, Benjamin Wesolowski. Cryptanalysis of Algebraic Verifiable Delay Functions. Advances in Cryptology – CRYPTO 2024, 2024, pp. 457-490. [doi:10.1007/978-3-031-68382-4_14](https://doi.org/10.1007/978-3-031-68382-4_14). Cryptanalysis of algebraic VDF candidates such as Sloth++, Veedo and MinRoot, which are built differently from the RSA-group squaring used here: attack research on VDF designs, and a reminder that a VDF's delay is an assumption, as the four-worker simulation in Exhibit 2 says of repeated squaring.

<!-- END GENERATED FURTHER READING -->

The page and this list share `src/reading.json`. Run `npm run reading:write` in the application directory after editing it; the build runs `npm run reading:check`. [The verification record](docs/doi-verification.json) records bibliographic metadata and editions. Existing cryptographic code and dated research claims are unchanged.

## Related demos

<!-- BEGIN GENERATED RELATED DEMOS -->

- [Time-Lock Puzzle](https://systemslibrarian.github.io/crypto-lab-time-lock-puzzle/)
- [VRF Gate](https://systemslibrarian.github.io/crypto-lab-vrf-gate/)
- [Factor Forge](https://systemslibrarian.github.io/crypto-lab-factor-forge/)
- [Beacon Lock](https://systemslibrarian.github.io/crypto-lab-beacon-lock/)
- [Pulse Chain](https://systemslibrarian.github.io/crypto-lab-pulse-chain/)
- [Consensus Arena](https://systemslibrarian.github.io/crypto-lab-consensus-arena/)

<!-- END GENERATED RELATED DEMOS -->

---

*"Whether you eat or drink, or whatever you do, do all to the glory of God." — 1 Corinthians 10:31*
