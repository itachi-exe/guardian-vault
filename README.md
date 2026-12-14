<img src="web/mark.svg" width="64" alt="Guardian Vault">

# Guardian Vault

[Create a vault](https://guardian-vault-onyx.vercel.app/#create) · [Manage a vault](https://guardian-vault-onyx.vercel.app/#onyx) · [Try recovery](https://guardian-vault-onyx.vercel.app/#replay) · [Watch the demo](https://guardian-vault-onyx.vercel.app/demo.mp4)

![Guardian Vault](docs/screenshots/home.png)

**Recover a vault without sharing a seed phrase.**

Two friends can help you replace a lost key. Neither can withdraw on your behalf. You choose the group and threshold when you create the vault. Only funds you deposit are covered.

[Onyx upload](https://rpc.onyx.testnets.gno.land/block_results?height=1838333) · [Testnet faucet](https://faucet.gno.land/) · [Gno setup](https://docs.gno.land/builders/getting-started/)

**Onyx status:** the upload succeeded at block 1838333. The [live vault](https://onyx.testnets.gno.land/r/g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm/guardianvault:g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm) completed a veto, a second vote, a transfer of control and withdrawal. The test trace is from GnoVM, not public transfers. The short delay is for demonstrations. Do not use real funds.

## Contents

[Setup](#setup) · [Walkthrough](#walk-through-the-vault) · [Receipts](#onyx-receipts) · [Architecture](#how-it-works) · [Tests](#run-the-realm) · [Calls](#inspect-the-deployment) · [Limits](#trust-model-and-limits) · [Roadmap](#roadmap)

## Setup

1. Open **Create a vault**. Enter 2 to 10 distinct guardian addresses, excluding the creator. Choose how many must agree. Review the list before sending it to a wallet. Valid draft addresses stay in the current tab until cleared or closed.
2. Select **Review in Adena** with an Onyx account or **Use gnoweb**. Pick one signing route. Confirm the network (`onyx-1`), realm, arguments and fees. Never enter private keys on the site.
3. Find the vault using its creator address. Under **Manage vault**, prepare a deposit in whole ugnot. Only the owner can deposit. On gnoweb, set the attached amount manually and verify it before signing.
4. Guardians can vote for a replacement address through the same screen. The owner can cancel an active round. The nominee claims after the delay. Refresh the lookup after each transaction, especially if a wallet reports an uncertain result.

![Choose guardians](docs/screenshots/create.png)

**Watch for changes** checks the selected vault every 15 seconds while this view is open. It reports changes in the page and requests browser notifications if supported. A background tab may pause, a closed page cannot alert, and a short-lived change may go unseen. Check the vault directly.

![Prepare a guardian vote](docs/screenshots/manage.png)

## Walk through the vault

The demo plays back a GnoVM test. It never signs. The separate manager reads Onyx and builds calls for user review. The live rehearsals used `gnokey`; a real Adena approval has not been independently verified.

### A lost key

The owner deposited 1.25 test GNOT before losing access. The vault requires two independent votes.

![A lost key](docs/screenshots/0.png)

### Propose a replacement

One guardian votes for a fresh address. This is a proposal, not authority to withdraw.

![Propose a replacement](docs/screenshots/1.png)

### Exercise the veto

The second vote starts a 30-block delay. **Cancel as owner** shows how to stop an unwanted transfer.

![Exercise the veto](docs/screenshots/2.png)

### Discard both signatures

Cancellation clears the nominee and increments the round. The existing balance stays put.

![Discard both signatures](docs/screenshots/3.png)

### Start again

One guardian signs for the replacement in the new round. Votes from the cancelled round no longer count.

![Start again](docs/screenshots/4.png)

### Lock the votes

Both guardians agree on one nominee. The contract records the first permitted claim height and stops accepting changes.

![Lock the votes](docs/screenshots/5.png)

### Check the countdown

The test clock advances 15 blocks. The owner can still veto, but the replacement cannot claim yet.

![Check the countdown](docs/screenshots/6.png)

### Prove control

At block 130, only the nominated address can sign the claim. A guardian cannot finish on its behalf.

![Prove control](docs/screenshots/7.png)

### Check the new owner

The owner changes before the funds move. Compare the owner field with the earlier nominee and check the balance.

![Check the new owner](docs/screenshots/8.png)

### Withdraw

The replacement key withdraws the full deposit. The bank check in the file test verifies the recipient received it.

![Withdraw](docs/screenshots/9.png)

### Check Onyx independently

Choose **View demo vault** to query the network. This historical capture shows the first public veto window, not the current interface.

![Check Onyx independently](docs/screenshots/lookup.png)

### Onyx withdrawal

After the delay, the nominee signed and withdrew 1.25 test GNOT. The creator remains the lookup key. The owner field now shows the replacement address.

![Recovered vault](docs/screenshots/recovered.png)

## Onyx receipts

The first vote was cancelled. The second reached quorum at block 1842150. A simulation rejected early finalization. The claim happened at block 1842187, after the 30-block delay. Each hash was checked against its block and transaction result.

| Call | Block | SHA-256 |
| --- | --- | --- |
| create | [1842138](https://rpc.onyx.testnets.gno.land/block_results?height=1842138) | `30b92f733be80f2cf5e6dd794334a4b1f08c567f7183d4b5c03b5aa905ffe342` |
| deposit | [1842139](https://rpc.onyx.testnets.gno.land/block_results?height=1842139) | `a9be62c9d0f16db0af31d8ad17baa34af9b1c5fe79f4ae0d5c595609e9813071` |
| alice1 | [1842146](https://rpc.onyx.testnets.gno.land/block_results?height=1842146) | `188c8acbe8e8e1c39b4b18af250d02db0a7f2e9b9a55264db3e44279c6389a59` |
| bo1 | [1842147](https://rpc.onyx.testnets.gno.land/block_results?height=1842147) | `1af37b26e02ee9ba2949f10b01bd88013997f40c77e93dad920bd8f4c8bff415` |
| cancel | [1842148](https://rpc.onyx.testnets.gno.land/block_results?height=1842148) | `e33dabe8ae2814758565fa6a43c060d33595ce2f968ddb5f4c7b5ee2e5ceae76` |
| alice2 | [1842149](https://rpc.onyx.testnets.gno.land/block_results?height=1842149) | `c928701f5e7a5fb36ca6804fd43a6f8e3639909bca6d6887bdc054262044683c` |
| bo2 | [1842150](https://rpc.onyx.testnets.gno.land/block_results?height=1842150) | `8a19a233292f69f596ffe90687c7054878f515901597fb1e69b76de1123f9b09` |
| claim | [1842187](https://rpc.onyx.testnets.gno.land/block_results?height=1842187) | `81479ea02cc87160c82f42cc27ca24a6d9d15ae9d8b6f172a42810fde8702cb6` |
| withdraw | [1842188](https://rpc.onyx.testnets.gno.land/block_results?height=1842188) | `ae7e25b776ce0146812bae75ca430e2e4015c7f215d97062870fbf8c0a6507a4` |

### Second rehearsal

[Second vault](https://onyx.testnets.gno.land/r/g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm/guardianvault:g1nanq4u5jcmkkcwxpclnyz6gsxm8776aymfhr9x). A different creator deposited 100,000 ugnot. An early simulation failed with `Not ready`. After the veto and fresh quorum the nominee claimed, withdrew the balance and left zero in the vault. Each receipt was checked against the block bytes and its indexed delivery result.

| Call | Block | SHA-256 |
| --- | --- | --- |
| create | [1844022](https://rpc.onyx.testnets.gno.land/block_results?height=1844022) | `0d0826cef0d0642cd8e0acf7e1415c28e23060c1e7afaa3417fd170b79c99847` |
| deposit | [1844023](https://rpc.onyx.testnets.gno.land/block_results?height=1844023) | `5be78b9899ea604b4bfdad9d64099971d6d0c369844ea087655b8718ee94c6f6` |
| owner1 | [1844024](https://rpc.onyx.testnets.gno.land/block_results?height=1844024) | `79ee54837aa9962c72ba9094aa1a3b63ba277d3804c74f006b355f691cd49588` |
| bo1 | [1844025](https://rpc.onyx.testnets.gno.land/block_results?height=1844025) | `96d799efad38dba5609ab65344e2a21c7ed51249ec7aa9918ddb604dbe78c2f0` |
| cancel | [1844026](https://rpc.onyx.testnets.gno.land/block_results?height=1844026) | `9c30909a54cda1509db2c1dac51d2bd4b72dd1fff06c73a320a16bb122a5773c` |
| owner2 | [1844027](https://rpc.onyx.testnets.gno.land/block_results?height=1844027) | `ea76bef06ca1717a6944f1228ca85b1df6c0fc128913c7651ea0155224f95eec` |
| bo2 | [1844028](https://rpc.onyx.testnets.gno.land/block_results?height=1844028) | `fe5d391e936acf0f16f53b1743c8db7e35373f6f6d336293171df84901b54657` |
| claim | [1844072](https://rpc.onyx.testnets.gno.land/block_results?height=1844072) | `51b17e4e200f58812ef6c2e7a6a02b94aa1673041b2d732c0fa840765447c7df` |
| withdraw | [1844073](https://rpc.onyx.testnets.gno.land/block_results?height=1844073) | `2acb297b626c728b8c4f11528579c79790001224e16d9b24d17cff95926b5b76` |

## How it works

```mermaid
flowchart LR
  U[Browser] -->|Read| A[Vault API]
  A -->|Query| O[Onyx realm]
  U -->|Review call| W[Adena or gnoweb]
  W -->|User signs| O
  O -->|Rendered state| A
  A -->|Open tab only| N[Change alerts]
  T[GnoVM test] -->|Snapshots| D[Offline replay]
```


`realm/vault.gno` holds ownership, balances, votes and heights. `Render` produces a status page for gnoweb. `Snapshot` exports the same state as a compact record. `web/api/vault.js` checks the activation queue and reads the rendered vault from Onyx. No server key is used. Network outages are reported separately from a missing vault.

`web/run.json` contains the Snapshot lines printed by `realm/recovery_filetest.gno`. The web player advances through those records without inventing block times. The recorded test uses two guardians, not the maximum ten.

Serve the static replay with `python3 -m http.server 8080 --directory web`. Open `http://localhost:8080`. Use Vercel with `web` as the root directory for the serverless lookup. With Playwright and Chromium installed, `python3 tests/readme_shots.py` captures the public walkthrough. The interface uses Geist under the [SIL Open Font License](web/LICENSE.txt).

## Run the realm

Use Gno v1.8.1 with GNOROOT pointing at the matching source checkout. From this repository root:

```sh
gno lint ./realm
gno test -v ./realm
bash policy/check.sh
node --test tests/onyx.test.js
```

The file test credits the realm account and sets transaction funds in the test runtime. It deposits 1,250,000 ugnot, exercises cancellation and a fresh recovery, then checks the recipient and vault balances with the bank. The unit test covers duplicate guardians, invalid thresholds, stale approvals, an early claim, the wrong claimant, overspending and the old owner losing access.

## Inspect the deployment

```sh
RPC=https://rpc.onyx.testnets.gno.land:443
PKG=gno.land/r/g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm/guardianvault
gnokey query -remote "$RPC" -data "${PKG}:g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm" vm/qrender
```

Use [gnoweb](https://onyx.testnets.gno.land/r/g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm/guardianvault) to call the functions below. Use distinct test accounts funded on Onyx. Keep the creator address as the vault ID, even after ownership changes. Append a colon and that ID to the realm URL to view status. Refresh for remaining blocks.

| Direct call | Who signs and what changes |
| --- | --- |
| Create(guardians, threshold) | Owner. Supply 2 to 10 distinct addresses separated by commas and a threshold from 2 to the group size. One vault per creator. |
| Deposit(id) | Current owner. Attach only ugnot. No other function accepts funds. |
| Withdraw(id, amount) | Current owner. Send a positive number of ugnot from the vault to the owner. |
| Configure(id, guardians, threshold) | Owner. Replace the list to add or remove members, or change the threshold. Clears votes. |
| Approve(id, nominee, round) | Guardian. The first approval proposes a fresh address. Others independently verify it and vote for that same address. |
| Cancel(id, round) | Owner. Clear the round before finalization, even after the timer ends. |
| Finalize(id, round) | The nominee signs after 30 blocks at quorum. Control changes, funds stay in the vault until withdrawn. Review the inherited guardian policy. |
| Expire(id, round) | Anyone. Clear a stalled round after 1,800 blocks from the first vote or 1,800 blocks after unlock if quorum was reached. |

A guardian may switch nominees before quorum. An uncooperative guardian cannot reserve the only proposal slot. Votes lock at quorum. The round number advances on reset, making delayed signatures for an earlier recovery unusable. A competing withdrawal or cancellation can still land before finalization. A lost quorum can strand funds.

## Trust model and limits

* Only vault funds are protected. A realm cannot take control of an ordinary wallet account. Funds that stay in the owner's normal account have no recovery.
* Guardians can collude. If the threshold of guardians agree, they can move the vault. The waiting period and the owner's cancel right are the defense, and they only help if the owner is watching.
* Guardian identities are public addresses. Anyone can see who the guardians are for a given vault.
* The owner must pick guardians carefully. Choosing people who know each other and could coordinate against the owner raises risk.

## Roadmap

- [x] Prove veto, recovery and withdrawal twice on Onyx.
- [x] Add tab-scoped change alerts, transaction review and an isolated timing candidate.
- [ ] Verify a real Adena signature and rejected prompts with a dedicated test account.
- [ ] Build and test durable alerts with delivery failure handling.
- [ ] Independently audit the final contract and timing policy, resolve findings and rehearse the reviewed build before any mainnet decision.

[Security review packet](docs/REVIEW.md) · [Verification workflow](.github/workflows/verify.yml) · [Geist font license](web/LICENSE.txt)

## License

Guardian Vault’s original code is available under the [MIT License](LICENSE). The bundled Geist font is covered separately by the [SIL Open Font License](web/LICENSE.txt).
