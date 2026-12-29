# MatchPaws

[Open the 3D simulator](https://subhothatsall8.github.io/matchpaws/) | [Kaggle notebook](https://www.kaggle.com/code/subhothatsall8/matchpaws-donation-matching) | [Study and methods](Writeup.md)

Test a single RM10 sponsor match. Try different needs, compare a randomized US field experiment with simulated rescue campaigns, and see what happens when donor behavior changes. No money moves. Use fictional pet names. PAWS Malaysia is an independent resource. There is no partnership, revenue claim or tracking of outside gifts.

## Reproduce locally

1. Use Node 24. Run npm ci, npm run build and npm run dev for the browser simulator. The static site in docs uses the build from dist. Python offline.py produces a single-file browser demo after a practice build.
2. Run python verify.py to compare notebook results to all three JSON inputs. Run python notebook.py to regenerate them. With pandas installed, python process_real.py independently checks the pinned source against the four aggregate rows. See real.py for data attribution and license.
3. Run npx playwright install chromium then npm test -- --workers=1 for desktop, mobile and offline checks. The visual checks write screenshots in the parent directory. For server mode follow [the ledger guide](server-guide.md) and run npm test -- sandbox --workers=1 with VITE_LEDGER=server after building that mode. Run node --test server-check.cjs separately.
4. See [pilot instructions](pilot/README.md). Run python pilot_test.py for synthetic checks. The kit compares two records locally. It cannot authenticate them. Never publish completed templates, credentials, donor records or receipts.

## Interpreting the results

The field panel uses real.json for response and dollar differences. The separate scenario panel reads scenarios.json. It compares donor-only results in paired synthetic campaigns. A positive middle 90% range suggests a limited trial, a negative one suggests pausing and a range crossing or touching zero keeps random offers. This is an illustrative rule, not a validated recommendation. Hosting is editable. Assume one visit per monthly active user, no paid inference, and exclude fees and labor.

## Credits

Original procedural Three.js character, Hairline basket, Astryx components and Hallmark design guidance. Design review used Unslop by Damir Sokolovsky (https://github.com/heydamir/unslop), CC BY 4.0. See [third party notices](NOTICES.txt).
## Adaptive sponsor rehearsal

Open the sponsor dashboard. Change the simulated trial counts or a pet age, compare the suggestion with a human choice, match one RM10 gift and click again with the same reference. Refund it, export CSV and inspect the reversed row. Two tabs in the same browser profile share a rehearsal via Web Locks and local storage on HTTPS where supported. Offline mode runs in one tab. Never put real information into this simulator. These local checks can be bypassed. The SQLite demo uses server transactions across tabs in one session, with a separate budget per session, revision checks, rate limits, CSRF protection and expiry. It is not a payment service. Test with two tabs, a RM10 cap and the same session. The second tab must refresh after a stale write. Archive before starting a new round. Production would require organizational accounts, authenticated payment webhooks, independent settlement checks and a shared cross-session reserve.

Attach the official petfinder-ai-fur-good competition input on Kaggle. For local builds set MP_PET_CSV to the extracted petfinder-adoption-prediction/train/train.csv before running notebook.py and verify.py. Seven JSON artifacts are compared. No raw database is included. PetFinder.my supplied the historical adoption data. field_build.py and outreach_build.py verify anonymous counts against the AEA file used in process_real.py. Historical outreach and randomized match results overlap and must not be counted as independent trials.

For usability testing invite consenting volunteers in your own community. Ask each to find the recommended recipient, change the audience, match once, identify both contributions and reverse it. Record only aggregate completion, elapsed times, failed steps and comprehension with permission. A usability study cannot establish fundraising uplift.

## Cloudflare Workers rehearsal deployment

The free-tier configuration uses a SQLite-backed Durable Object per session, a 100 request/minute per-IP edge limiter, same-origin API and secure six-hour session cookies. The React build and API must be on the same origin. GitHub Pages stays in practice mode. No external payment provider is connected. Use fictional data. Do not use these isolated session balances to authorize real spending.

From PowerShell with Node 24, npm ci and then ./edge-build.ps1. Run npx wrangler@4.177.0 dev --local --port 8793 and node edge-test.mjs in a second terminal. For permanent deployment use a signed-in Workers Free account, check the destination with npx wrangler@4.177.0 whoami and run npx wrangler@4.177.0 deploy. Check node edge-test.mjs https://YOUR-WORKER-HOST using a fresh test session. A temporary account must be claimed before its deadline. Never commit claim links or .wrangler files.

[15-minute shelter exercise](pilot/rehearsal.md) | [Private review checklist](pilot/review.md)

## Review a simulated sponsor round

Open the sponsor dashboard and choose **Review matches and refunds** below the five recent gifts. Search by exact reference to reverse an older match. The allocation bars and event balances always cover the entire current round. Export all events before clearing the round. Tied timestamps suppress intermediate balances. Only simulated gifts and refunds are included. There is no bank verification, immutable audit log or recovery after reset.

Run `node audit-test.mjs` for budget consistency checks. Run `npx playwright test audit.spec.cjs --workers=2` for phone and desktop checks. The design draws on the public discussion of replay and constrained matching in [PawDays](https://www.kaggle.com/code/ericzdy/pawdays-matching-care-days-for-long-wait-pets) and [Matchlight R3](https://www.kaggle.com/code/zaifei27/matchlight-r3-auditable-shelter-sponsor-matching). The implementation uses MatchPaws round records.

## Language selector

Every fresh load starts in English. Select Bahasa Melayu in the header to switch the interface, including the simulator, research panels, budget controls and ledger. Switching keeps the current round. Reloading returns to English. CSV field names and external resources keep their original formats.
