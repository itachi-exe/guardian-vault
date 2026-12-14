# Guardian Vault | independent review request

**Status: not audited. No mainnet deployment.** Review an immutable Git revision and record its SHA in the report. Do not request private keys. Reproduce in a disposable local environment without sending funds.

## Scope and evidence

- `realm/vault.gno` is the Onyx implementation. The published module is `gno.land/r/g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm/guardianvault`. Check `vm/qfile` against source. The deployed manifest also includes chain-generated `addpkg` metadata.
- `policy/time-window.patch` is a separate review candidate, not an upgrade to the live vault. `bash policy/check.sh` applies it to temporary sources, runs lint and unit tests, then removes only that temporary directory. Do not reinterpret existing block values as timestamps.
- `web/onyx.js`, `web/app.js`, `web/api/vault.js` and the signing surface are in scope. The browser observes public addresses. Browser state and RPC responses are not authorization. A wallet must independently display the exact call, recipient, fees and attached amount.
- Reproduce the [tests](../README.md#run-the-realm) and check [both receipt sets](../README.md#onyx-receipts). The bank file test targets the Onyx block policy only. The candidate needs full timestamp-driven integration and network tests.

## Timing and assumptions

The testnet window is 30 blocks. The candidate uses consensus time, a 72-hour minimum after quorum and a seven-day expiry from the first vote or from unlock once quorum is reached. Claim must fail at expiry. The clock must not depend on a laptop. Review clock drift, halted chains and transaction order at the cancel/claim boundary. A change to this policy requires a new deployment, a matching reader and explicit migration consent. The current Onyx reader is not a candidate-network client.

## Review matrix

1. Check direct calls and session-key restrictions on every entry point. Attempt value attachment to nonpayable methods locally. Check atomic rollback on bank failures, fee accounting and aggregate backing across vaults.
2. Verify unique guardian and nominee validation, split votes, changes before quorum, stale signatures, threshold changes, expiration and reset. Confirm that a guardian cannot substitute the payout address.
3. Model a colluding quorum, lost owner, replacement key compromise and malicious owner. The new owner inherits guardians until reconfiguration. A previously compromised owner can still act before finalization.
4. Check stale state, network selection, wallet account switching, duplicate submission, mobile gnoweb handoff, RPC divergence, notification permission denial, offline periods and suspended tabs. Gnoweb URLs may disclose parameters to the destination and browser history. The current watcher is best effort, not a safety guarantee.
5. Report severity, exact source line, reproducible test, expected and actual state, asset impact and retest result. Require an unaffiliated reviewer, written findings, fixes and exact-revision retest. No release with unresolved high or critical findings, untested timing, unverified wallet signing or missing durable notification coverage.
