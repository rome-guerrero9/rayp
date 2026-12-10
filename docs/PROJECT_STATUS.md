# RAYP — Project Status

**Canonical state of record.** Read this at the start of every session, edit at the end of every milestone. Anything not in this file (or another committed doc it links to) does not exist as far as this project is concerned.

Last updated: 2026-12-10 — PR #1 cleanup pass (numbering fix, cross-ref updates, grant proposal applicant header, README pointer). No on-chain or submission milestones in this pass.

> **Gap flag:** no project-level activity recorded between 2026-06-16 and 2026-12-10 (about 6 months). The only commits on master in that window are daily bot cron state updates. If real work happened off-record in that window, add a Recent activity entry for it below; otherwise assume the project paused.

---

## At a glance

| Area | Status |
|---|---|
| Smart contracts | Implemented; 11 contracts, ~3,020 nSLOC in audit scope |
| Local test suite | 214 tests passing, 0 failures (claim per `AUDIT_SCOPE.md` — re-run before sending to a firm) |
| Arbitrum Sepolia deployment | Deployed 2026-04-17 — see `SEPOLIA_DEPLOYMENT.md` |
| Sepolia source verification on Arbiscan | Not done — `forge verify-contract` pending per contract |
| Arbitrum One mainnet deployment | Not deployed |
| Multisig (Arbitrum One Safe) | **Verified 2-of-3** on-chain 2026-06-16 — see `MULTISIG.md` |
| Audit scope document | Committed — `AUDIT_SCOPE.md` |
| Audit cover email | Committed — `AUDIT_COVER_EMAIL.md` |
| Audit submission | **Unconfirmed** — claimed sent 2026-04-20 but no thread URL / firm response in repo |
| LTIPP forum post draft | Committed — `ARBITRUM_FORUM_POST.md` (not yet published) |
| Arbitrum DAO grant proposal | Committed — `RAYP_DAO_Grant_Proposal.md` (not yet submitted) |
| Optimism Retro Funding application | Drafted within `RAYP_DAO_Grant_Proposal.md` §8.2 (not yet submitted) |
| Mirror post | URL not recorded — see `MIRROR_POST.md` |
| Regime signal bot | Implemented in `bot/`, daily GH Actions cron in `.github/workflows/regime-bot.yml` |

---

## Repository layout

```
src/                     — RAYPVault, OracleAggregator, RegimeDampener,
                           KeeperRegistry, NeutralStrategy, BullStrategy,
                           BearStrategy, CrisisStrategy, BaseStrategy,
                           AaveMoneyMarketStrategy
test/                    — Foundry test suite (214 tests)
script/DeployRAYPSepolia.s.sol  — Sepolia deploy (12 contracts incl. mocks)
script/DeployStrategies.s.sol   — Mainnet strategy deploy (hardcoded Arbitrum addrs)
bot/                     — Regime signal bot (TypeScript)
.github/workflows/       — Daily cron for the bot
docs/                    — This file and related artifacts (see below)
```

### `docs/` inventory

| File | Purpose | State |
|---|---|---|
| `PROJECT_STATUS.md` | This file — canonical state | Current |
| `SESSION_PLAYBOOK.md` | Start/end-of-session ritual | Current |
| `SEPOLIA_DEPLOYMENT.md` | Recorded Sepolia addresses + role mapping | Current |
| `MULTISIG.md` | Safe address + owner set + verification record | Verified 2026-06-16 |
| `AUDIT_SCOPE.md` | Audit scope, threat model, invariants | Current |
| `AUDIT_COVER_EMAIL.md` | Outbound email for audit firm | Current |
| `ARBITRUM_FORUM_POST.md` | LTIPP forum draft | Ready to publish |
| `RAYP_DAO_Grant_Proposal.md` | Full ARB + OP grant proposal | Ready to submit |
| `MIRROR_POST.md` | Mirror post URL slot + body snapshot | Stub — URL not recorded |

---

## Known unknowns

The items below are still off-record and must be confirmed before any public commitment depends on them:

1. **Audit submission record.** A submission to Code4rena / Sherlock was claimed for 2026-04-20 but no thread URL, contest page, or firm response is in the repo. Treat as **not submitted** until a thread URL is found. The committed `AUDIT_COVER_EMAIL.md` is a *draft* of the outreach, not evidence it was sent.
2. **Mirror post URL.** If a Mirror post about RAYP exists, its URL is unrecorded. If it doesn't exist, delete `docs/MIRROR_POST.md` and note "Mirror: never published" here.
3. **Pre-mainnet admin custody.** `SEPOLIA_DEPLOYMENT.md` records the deployer EOA as admin / guardian / treasury on testnet. This is fine for Sepolia but **must not carry to mainnet** — mainnet roles must be granted to the verified Safe at deploy time, not transferred post-deploy. Track as a hard gate in the mainnet checklist.

---

## Open work items

In rough dependency order. Mirror substantive ones as GitHub Issues so they survive across devices.

### Immediate (this week)

1. **Resolve the audit-submission ambiguity.** Search email for any 2026-04-20 outreach to Code4rena / Sherlock. If found, paste the thread URL into `AUDIT_SCOPE.md` §"Submission record". If not found, assume not submitted and send `AUDIT_COVER_EMAIL.md` cleanly.
2. **Run `forge test` on a clean checkout** and confirm the "214 passing, 0 failing" number in `AUDIT_SCOPE.md` and the grant proposal. Update both if the count has drifted.

### Pre-mainnet sequence

3. **Verify all 8 production contracts on Arbiscan Sepolia.** `forge verify-contract` per contract. Strongly expected for public transparency — committee reviewers, auditors, and depositors inspect contracts through the explorer. Not technically gating audit submission (firms audit from repo source), but a visible signal of maturity.
4. **Publish the LTIPP forum post.** `ARBITRUM_FORUM_POST.md` is ready. Once posted, record the forum URL here and in the grant proposal §11.
5. **Submit the Arbitrum DAO grant proposal.** `RAYP_DAO_Grant_Proposal.md` §8.1 (200K ARB). Recipient address is the Safe (now verified — see `MULTISIG.md`).
6. **Submit the Optimism Retro Funding application.** Same proposal §8.2 (500K OP). Gated on confirming the current Retro Funding round is open and the eligibility criteria for the proposal language.
7. **Complete the Code4rena audit.** Submission → contest → C/H remediation → re-test. Tracked weeks 3-6 in the grant proposal milestone schedule. Upstream prerequisite: item #1 resolved so we know whether a 2026-04-20 submission is already in flight.
8. **Set up Immunefi bug bounty.** Referenced in the risk disclosure of both forum post and grant proposal. Need a concrete tier (size, scope, payouts) before mainnet.
9. **Mainnet deploy.** Hard-blocked on item #7 (audit completed, C/H findings merged). Deploy script must grant all admin roles to the verified Safe in the same broadcast — no post-deploy ownership transfer.
10. **Bootstrap the keeper network.** Five-plus independent keepers within 30 days of mainnet (per grant proposal §7). Distribute the 50K ARB keeper-incentive allocation per the budget.
11. **Seed TVL phase.** $5M cap, whitelisted depositors, 90-day duration (per grant proposal §6, weeks 8-10). Not started.
12. **Public launch + regime signal API.** Final milestone in the grant timeline. Includes the public dashboard and SDK referenced in the public-goods allocation.

---

## Recent activity (newest first)

- 2026-12-10 — PR #1 cleanup pass. Fixed open-work-items numbering (was `1, 2, 4, 5, ..., 13`, now `1–12`), corrected stale cross-references in the mainnet item, added applicant header + Paragraph research-post URL to the grant proposal, added `docs/` pointer to `README.md`, clarified that Arbiscan Sepolia verification is for public transparency rather than an audit-firm prerequisite. No on-chain action.
- 2026-06-16 — Arbitrum One Safe verified on-chain as 2-of-3. Pre-verification state was 2-of-2; added `0x6aeDf63D…bb50` as a third recovery owner via Safe UI before flipping the doc to verified. Owner set, threshold, and cast-call evidence now recorded in `MULTISIG.md`.
- 2026-06-16 — Off-record drafts consolidated into `docs/` (forum post, audit scope, cover email, grant proposal, Sepolia deployment record). Four pre-submission fixes applied to grant proposal + forum post: deduped table, recast Week 1-2 milestone since Sepolia is already live, dropped contradictory USD audit estimate, renamed "RPGF Round 4" → "Optimism Retro Funding". PR #1 carries all of this.
- 2026-04-17 — Arbitrum Sepolia deploy: 12 contracts (8 production + 4 mocks). Deployer EOA `0x9F4B…f815` holds admin / guardian / treasury roles on testnet.
- 2026-04-22 — Latest commit on master before this consolidation (`37d35ce`): regime signal bot + daily GH Actions cron.

---

## Session ritual

See `SESSION_PLAYBOOK.md`.
