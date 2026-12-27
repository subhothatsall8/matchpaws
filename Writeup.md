# MatchPaws | Does doubling a gift bring more donors?

A shelter has a sponsor willing to match ten ringgit. Should it promise a higher response? Our answer is to test a small offer first. MatchPaws shows donors where the extra money goes and lets shelters see when a match simply moves sponsor cash without attracting more donors.

## Try it
Enter a pet name and select an urgent need. Give RM10 there, then try another card. The receipt separates the single RM10 match from direct gifts. Food is just the first option. No model infers need from a name. The public simulator runs in the browser and takes no payment.

## Why we recommend a pilot
We recomputed group counts and donation totals from 50,083 US charity mailings in Karlan and List (2007). For reproducibility without network access the notebook uses four aggregate rows, with a raw-file verifier in the repository. Adapted from the [AEA replication data](https://doi.org/10.3886/E113224V1), copyright 2007 American Economic Association, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The control group gave 298 times in 16,687 letters. Pooled matching offers yielded 736 gifts in 33,396 letters. The difference was 4.18 responses per thousand (95% score interval 1.57 to 6.68). The relevant 1:1 comparison yielded 231 gifts in 11,133 letters, a difference of 2.89 per thousand (-0.38 to 6.29). The interval includes zero. Even the pooled dollar gain per letter is uncertain. Intervals are marginal, without multiple comparison adjustment. These prior donors cannot establish a Malaysian rescue conversion rate or rank needs.

## What could go wrong?
Separately, a synthetic trial of 24,000 visits fits response differences by need. We compare targeting the largest estimated gain against random offers and no match. The notebook checks independent randomized logs, then runs 300 paired campaigns per scenario under a common RM300 ceiling. Targeting adds RM78.50 in average donor gifts over random when assumptions hold, nothing with no response and loses RM60.73 when preferences shift. The simulator keeps this model out of checkout. A real pilot would randomize eligible visits, compare verified donor receipts per visitor and stop scaling if incremental giving remains uncertain.

## Economics and trust
At 1,000 visitors, the stable scenario averages RM1,070.33 in gifts plus RM300 sponsor cash. Subtract RM5 assumed hosting and RM0 paid inference for RM1,365.33 before fees and labor. Change the cost or audience to stress-test this illustration. No partner or revenue is claimed.

A sponsor would pledge a capped fund for a named shelter in return for an auditable impact report. Donor payments would settle directly to the verified shelter. The sponsor would release matches against reconciled, non-refunded receipts. The separate Node sandbox uses transactional uniqueness, session isolation and rate limits. Its cap is per demo, not per person. Live use requires a campaign-wide reserve, verified payment events and refund handling. The public practice page has no authority over money.
