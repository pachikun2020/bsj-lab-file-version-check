# Security policy

Security fixes target the latest code in the default branch. No response time or security certification is promised.

## Reporting a vulnerability

Please do not publish exploit details, credentials, personal information or real files in a public Issue or pull request.

If GitHub's **Security → Advisories → Report a vulnerability** is available, use that private channel. Private vulnerability reporting must be enabled by the maintainer before the repository becomes public. If the button is absent, post only a request for a private reporting channel, without vulnerability details. The maintainer will arrange a private channel.

Include the affected version, browser/OS, a minimal reproduction using fictional files, the observed impact and any suggested fix. Do not test against other people's deployments, accounts or data. Permission to test someone else's instance must come from its operator.

## Scope and limitations

FVC is a static client application. It reads the files you select in the browser and compares them in memory; it does not send, log or persist file names, contents, sizes, timestamps or hashes. A Service Worker caches the app's own static assets. The page's `connect-src 'none'` CSP blocks page-initiated network connections.

Hosting providers may process ordinary access logs for the page and its assets. HTTPS, response headers (see the README), deployment access rules and cache updates must be checked for each deployed instance. A successful source review does not certify every deployment. Same-origin script compromise or local device access can affect what the browser holds.
