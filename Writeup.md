# MatchPaws | Can a shelter raise its first ringgit without history?

Luna needs a vet visit. A new rescuer needs food for Rafi. A sponsor wants to support both but only has one limited pledge. MatchPaws lets a donor give directly, lets the sponsor decide when to match, and shows exactly what each appeal receives. No one needs to wait for a statistical test to give.

## Try the portfolio

Download MatchPaws.html. Open fundraisers, choose Rescue and add Rafi with no history. Use a fictional example, select food and mark the expense checked for the demonstration. Give RM25 with no sponsor. Choose Pledges, enter RM1,000 and create one. Simulate a block of 20 pairs on Rafi. Compare Protected with Every eligible gift. The active rule changes the actual checkout quote. Confirm another RM25. Reverse the second receipt and inspect the restored credit. Switch to Bahasa Melayu. Reloading resets this portfolio.

The portfolio supports ten appeals and ten pledges. Sponsors can restrict a pledge to one of two example shelters, a category, a ratio, a deadline and a per-gift ceiling. A donor selects at most one pledge per gift. A cap limits attribution and receipts show who paid. These benefits might motivate sponsors. We have no sponsor commitment or measured willingness to pay.

The separate receipt sandbox below the portfolio retains the reservation, expiry and chargeback exercises. It has a different local ledger. Import a trial using the example JSON for that campaign. Changing the rescue name or expense clears personal trial counts. A mismatched or expired file is rejected. Widget.html runs the single fixed trial check in a listing without a network connection. It uses the older single-look threshold, independently of the portfolio.

## Decision behind the offer

For a zero-data appeal the sponsor can offer a universal match, pause or opt into an example pilot. The interactive pilot uses synthetic 7% and 23% response rates to show the mechanics. It reserves enough headroom for the entire next block, charges actual simulated gifts and permits at most 20% of the pledge for exploration. Outcomes are fictional. Normal checkout receipts are never treated as randomized evidence.

Each ranked rule uses paired randomized observations. Estimate each rate with a Beta(1,9) prior. Donor gain ranks the difference in response rates as a proxy for money. Efficiency divides that difference by the matched rate. Balanced discounts the difference by 0.65 posterior standard deviations and divides by the square root of the matched rate. Welfare multiplies that result by one plus waiting risk plus a shelter flag. Protected requires a positive practical margin after a 0.84 deviation discount and a one-sided Fisher p-value at most 0.05/9. At most three preselected appeals and three scheduled looks at 20, 40 and 60 observations per arm are allowed. Repeated inspection outside that design, selection after observing results and dependent assignments can invalidate inference. These are heuristics, not guarantees.

The waiting lookup used 11,565 single-pet listings with five rescuer-disjoint folds. Age and species gave AUC 0.662 versus 0.654 for age alone. Waiting is distinct from veterinary urgency. The existing US randomized letter analysis uses 27,820 recipients in two relevant arms. All four held-out recency segment dollar intervals include zero. Transfer to Malaysian fundraising remains unproven.

## What happened from visitor one?

We fixed the policy code and protocol before generating 3,600 synthetic worlds across twelve environments. Each world uses 1,000 visitor slots with no free prior history. Reuse that world at five prospectively assigned limits from RM50 to RM1,000. Include small and large gifts, repeat behaviour, displacement, fatigue, withdrawal, changing effects and refunds. Count pilot donations, matching and fees. The experiment fixes the match at RM5 per eligible gift, unlike the configurable checkout. For ranked policies we use up to 360 initial visitor slots for randomized pairs. Only complete blocks inform the final choice. The interactive pilot requires more headroom than the simulation, which can exhaust its allowance mid-block. Refunds reduce settled spending without recycling vouchers. Random selects a need per later visit. Universal starts on the first visit. The no-match comparator includes the same hosting charge.

At RM250, universal matching averaged RM75.41 net incremental donor money (95% simulation interval RM67.92 to RM82.91), spending RM218.11 in settled matches. Random returned RM55.91 on RM154.08. Donor gain returned RM25.15 on RM91.89. Protected returned RM12.61 on RM43.25. Universal beat random by RM19.50 (paired interval RM14.98 to RM24.02). Universal still had negative donor margin in 27.81% of worlds. This challenges the use of strict targeting for small samples. The welfare rule directed RM25.03 to flagged needs versus RM24.62 for balanced. An increase in flagged spending does not prove better care. The experiment counts RM500 targets crossed without stopping subsequent traffic. Average spend differs even at a common cap. The RM50 pool has ten available vouchers and reports unused credit. There is no claim of identical realized spending.

Results use shared potential-outcome draws and internally designed scenarios. Intervals describe simulated averages and omit external validity uncertainty. V9 and V10 remain as separate historical experiments. Their results are not interchangeable with V11.

## Costs, payment and misuse

Assume 1,000 active users with one visit each, RM5 hosting, local inference at RM0 and 2% fees on incremental donor and sponsor flows. Universal adds about RM293.52 including sponsor money. RM30 of extra labour leaves RM45.41 donor-only margin. Change traffic and overhead in Results. The linear forecast assumes proportional pledges. No provider quote is implied. A local Chromium run with fourfold CPU slowdown observed the full app after 4.64 seconds and the widget after 0.42 seconds. The app was about 723 KB gzipped. This was one desktop measurement.

The shelter would receive donations directly and invoice sponsors for eligible settled receipts. All payments, reviews and renewals are simulated. Duplicate references, caps and reversals are checked locally. A browser reset can erase records. A real rollout requires authenticated settlement, cross-device idempotency, identity checks, rate limits, refund reconciliation and independent monitoring. No real user trial, live integration or actual fundraising is claimed.
