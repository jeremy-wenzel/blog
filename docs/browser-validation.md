# Browser validation

Codex environment setup (Linux): `npm ci && npm run browser:setup:ci`. On a local Mac use `npm run browser:setup`. Then `npm run build && npm run browser:test`. The preview server is managed by Playwright. Screenshots are written to browser-evidence/ and the HTML report to playwright-report/.

The lockfile pins Playwright to 1.56.1. Codex uses its preinstalled Linux browser libraries. GitHub Actions uses Ubuntu 24.04 and runs `npm run browser:setup:ci -- --with-deps` to install the system libraries as well.

PRs touching UI or validation files run tests and attach artifacts; same-repository PRs also receive a bot comment with inline screenshots. The publication job does not execute PR application code, and fork PRs do not receive write permissions. Screenshots are public, and evidence branches retain screenshot history until removed. Review screenshots before merging. Browser setup in Codex itself must still be configured and verified separately.
