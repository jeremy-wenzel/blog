# Browser validation

Codex environment setup (Linux): `npm ci && npm run browser:setup:ci`. On a local Mac use `npm run browser:setup`. Then `npm run build && npm run browser:test`. The preview server is managed by Playwright. Screenshots are written to browser-evidence/ and the HTML report to playwright-report/.

Playwright is pinned to 1.56.1 in the setup scripts and installed without changing the application lockfile. This is a deliberate bootstrap choice; move it to a lockfile-backed devDependency when npm registry access is available.

PRs touching UI or validation files run tests and attach artifacts; same-repository PRs also receive a bot comment with inline screenshots. The publication job does not execute PR application code, and fork PRs do not receive write permissions. Screenshots are public, and evidence branches retain screenshot history until removed. Review screenshots before merging. Browser setup in Codex itself must still be configured and verified separately.
