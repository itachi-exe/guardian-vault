# Guardian Vault

**Recover a vault without sharing a seed phrase.**

Two friends can help you replace a lost key. Neither can withdraw on your behalf. You choose the group and threshold when you create the vault. Only funds you deposit are covered.

[Onyx upload](https://rpc.onyx.testnets.gno.land/block_results?height=1838333) · [Testnet faucet](https://faucet.gno.land/) · [Gno setup](https://docs.gno.land/builders/getting-started/)

**Onyx status:** the upload succeeded at block 1838333. The realm is awaiting network approval. The test trace is from GnoVM, not public transfers. The short delay is for demonstrations. Do not use real funds.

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
