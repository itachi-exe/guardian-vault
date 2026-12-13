<img src="web/mark.svg" width="64" alt="Guardian Vault">

# Guardian Vault

[Try recovery](https://guardian-vault-onyx.vercel.app/#replay) · [Watch the GnoVM recording](https://guardian-vault-onyx.vercel.app/demo.mp4) · [Activation request](https://github.com/gnolang/gno/issues/6628)

![Guardian Vault](docs/screenshots/home.png)

**Recover a vault without sharing a seed phrase.**

Two friends can help you replace a lost key. Neither can withdraw on your behalf. You choose the group and threshold when you create the vault. Only funds you deposit are covered.

[Onyx upload](https://rpc.onyx.testnets.gno.land/block_results?height=1838333) · [Testnet faucet](https://faucet.gno.land/) · [Gno setup](https://docs.gno.land/builders/getting-started/)

**Onyx status:** the upload succeeded at block 1838333. The realm is awaiting network approval. The test trace is from GnoVM, not public transfers. The short delay is for demonstrations. Do not use real funds.

## Walk through the vault

These are desktop captures from the public site. **Try recovery** steps through a recorded GnoVM test. It never asks for keys or sends transactions. **Find a vault** is a separate read-only Onyx lookup. The live signing surface is gnoweb after approval.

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

Choose **Use project address** to query the network. A pending package is different from an empty vault or an unreachable node.

![Check Onyx independently](docs/screenshots/lookup.png)

## How it works

`realm/vault.gno` holds ownership, balances, votes and heights. `Render` produces a status page for gnoweb. `Snapshot` exports the same state as a compact record. `web/api/vault.js` checks the activation queue and reads the rendered vault from Onyx. No server key is used. Network outages are reported separately from a missing vault.

`web/run.json` contains the Snapshot lines printed by `realm/recovery_filetest.gno`. The web player advances through those records without inventing block times. The recorded test uses two guardians, not the maximum ten.

Serve the static replay with `python3 -m http.server 8080 --directory web`. Open `http://localhost:8080`. Use Vercel with `web` as the root directory for the serverless lookup. With Playwright and Chromium installed, `python3 tests/readme_shots.py` captures the public walkthrough. The interface uses Geist under the [SIL Open Font License](web/LICENSE.txt).

## Run the realm

Use Gno v1.8.1 with GNOROOT pointing at the matching source checkout. From this repository root:

```sh
gno lint ./realm
gno test -v ./realm
```

The file test credits the realm account and sets transaction funds in the test runtime. It deposits 1,250,000 ugnot, exercises cancellation and a fresh recovery, then checks the recipient and vault balances with the bank. The unit test covers duplicate guardians, invalid thresholds, stale approvals, an early claim, the wrong claimant, overspending and the old owner losing access.

## Inspect the deployment

```sh
RPC=https://rpc.onyx.testnets.gno.land:443
PKG=gno.land/r/g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm/guardianvault
gnokey query -remote "$RPC" -data "${PKG%/*}" vm/qinertpaths
```

Once enabled, use [gnoweb](https://onyx.testnets.gno.land/r/g154y9qqvjfr4ang7d0hvshgjwutfra04ufvsupm/guardianvault) to call the functions below. Use distinct test accounts funded on Onyx. Keep the creator address as the vault ID, even after ownership changes. Append a colon and that ID to the realm URL to view status. Refresh for remaining blocks.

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