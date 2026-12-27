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
