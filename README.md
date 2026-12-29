# MatchPaws V11

[Open the fundraising demo](https://subhothatsall8.github.io/matchpaws/#fund11) · [Listing widget](https://subhothatsall8.github.io/matchpaws/Widget.html) · [Video](https://youtu.be/B5Mo1xBGRCw) · [Kaggle V11](https://www.kaggle.com/code/subhothatsall8/matchpaws-donation-matching/versions/11)

Can a rescue take its first donation without a sponsor or historical data? Start in **Rescue**, create an appeal, try **Give**, then compare **Pledges** and **Results**. English is the default on reload. Bahasa Melayu can be selected manually. The shared practice portfolio resets on reload. The older receipt exercise has its own ledger. Use fictional data only. No real charges or subscriptions are created.

At RM250 in the simulated visitor-one study, matching all eligible gifts produced the highest average net donor gain, with larger exposure under adverse conditions. See the [methods and limits](Writeup.md), [budget table](v11/policy-results.csv) and [environment breakdown](v11/environment-results.csv). No real fundraising outcome is claimed.

## Run without a server

Download docs/index.html and open it in a browser. The file is the HTML output of the Kaggle notebook. The widget is self-contained too. For a source build use npm ci, npm run build and python offline.py. Run python v11/widget.py to regenerate the widget.

## Reproduce

Run MatchPaws.ipynb in Kaggle with the PetFinder AI Fur Good competition data attached. Locally the V11 comparison alone uses Python with NumPy and SciPy. Run python v11/run.py, python v11/verify-rule.py and node v11/engine-test.mjs from the repository root. For a browser smoke test, create v11/test, set TEST_CHROME to a Chromium executable, then run node v11/portfolio.cjs docs/index.html. See [notices](NOTICES.txt) for credits. The Pages release uses the offline build with no payment or API server.
