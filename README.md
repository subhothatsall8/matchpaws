# MatchPaws

[Try the practice page](https://subhothatsall8.github.io/matchpaws/) | [Notebook](https://www.kaggle.com/code/subhothatsall8/matchpaws-donation-matching) | [Methods](Writeup.md)

No live payments. The static page runs locally in the browser. For transactional sandbox controls use [server mode](server-guide.md). Use fictitious pet names only.

## Reproduction
- Python 3.11+ with standard library: run python notebook.py to regenerate the notebook and JSON outputs. With pandas, run python process_real.py to independently check the pinned research file against the four aggregates. Data attribution and licensing are in real.py and Writeup.md.
- With Node 24 run npm ci and npm run build -- --base=./ for the practice page. Copy dist contents into docs to update the preview.
- Run node --test server-check.cjs for the ledger. Install Playwright Chromium, then run npm test -- --workers=1 after building the desired mode. Keep VITE_LEDGER=server set for both build and tests for the ledger variant.
- Do not connect these sandbox routes to real payments. The server limit belongs to one demo session. See server-guide.md.
