# Agent instructions

For changes affecting the UI:
1. Run `npm ci` and `npm run build`.
2. Install browser tooling with `npm run browser:setup` (Linux CI/Codex: `npm run browser:setup:ci`).
3. Run `npm run browser:test`. The suite starts the production preview automatically.
4. Exercise changed interactions in Chromium at desktop, tablet and mobile widths. Add or update tests for the affected behavior; generic smoke tests are not sufficient for new features.
5. Inspect the screenshots in `browser-evidence/` if image inspection is available. Check clipping, readability, overlap and unexpected horizontal scrolling. Fix issues and repeat. Do not update visual baselines merely to silence regressions.
6. Report build/test results and link screenshot artifacts in the PR. Never claim visual inspection if it was unavailable.

If Chromium cannot launch in the Codex environment, report the blocker and use the PR browser-validation workflow as independent evidence. Do not merge based on unverified screenshots.

The CI workflow publishes public screenshots of this public site to a dedicated evidence branch per same-repository PR. Never capture private data, credentials, or authenticated pages.
