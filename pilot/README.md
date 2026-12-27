# MatchPaws | Shelter pilot protocol

Status: proposal only. No partner, endorsement or payout is implied. The website is a sandbox. The PAWS Malaysia link is an independent resource, not a pilot or attribution mechanism.

## Invitation draft (not sent)

Would your shelter consider a small, two-week trial of donation matching? You would keep your existing checkout and approve every claim. We would start with a no-money rehearsal, then proceed only with a confirmed sponsor and written approval. We would ask for aggregate visit counts and a local reconciliation by your finance lead, never donor names or access to your account. You could stop the trial at any time. Would a 20-minute scope discussion be useful?

## Before launch

1. The shelter verifies its own official channel and checkout. Sign a scope with the shelter, sponsor and operator covering dates, dedicated campaign identifier, allowed copy, eligibility, matching ratio, per-gift maximum, hard budget, receipt rules, withdrawal and refund windows, privacy, pause contact and who may publish which totals. Store agreements privately. Use separate production and rehearsal records.
2. Rehearse without real funds. Have the shelter's checkout enforce a shared atomic reserve, unique payment references and refund reversals. The supplied demo cap is only per session. Do not use its counters for settlement. Stop for unexplained balance differences, exhausted funds, checkout faults or withdrawn consent.
3. For an approved trial randomly assign eligible first visits equally to ordinary checkout or a clearly described 1:1 offer. Keep assignment stable through checkout, exclude staff and known bots before assignment and stop both arms when the agreed window or cap is reached. Count assigned visits including non-donors. Never promise a match after exhaustion. Use separate anonymous aggregate counts for each arm. Primary metric is settled net donor MYR per assigned visitor. Show sponsor funds separately. Report denominators, missing data and refunds. Treat small samples as feasibility evidence, not proof of impact.

## Private review after the window closes

Work on a private device outside public folders. Keep original provider and shelter-issued bank exports separately under the shelter's control. Map them into the supplied headers. Use opaque local references only, no personal data, credentials or receipts. One campaign only, MYR integer sen, ISO dates, one provider row per settled transaction after all adjustments, one independent shelter credit per dedicated payout batch. No mixed batches. Enter the closed accounting period including settlement lag and the agreed net sponsor limit in approval.json. The comparison assumes net sponsor support no greater than donor net. Review different contracts manually.

Run python reconcile.py PATH_TO_PRIVATE_FOLDER with Python 3.11+. A match only shows internal consistency. It cannot prove authenticity, completeness, causal attribution or donor eligibility. No data is transmitted. Duplicate event IDs, unmatched batches and pending entries block the report. Never count pledges, visits, screenshots, sandbox gifts or unrelated donations. Re-run after reversals. A second reviewer must check the original sources independently, confirm campaign attribution and match eligibility, record fees and exceptions, sign the dated result, and obtain permission for any public aggregate. Do not upload populated files or hashes to GitHub or Kaggle.
