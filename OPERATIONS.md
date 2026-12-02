# How Work Runs operations

## Infrastructure and dependencies

- Production is https://howworkruns.com/ on GitHub Pages. The repository is `zandergrant/workrefactor`, and `CNAME` records the custom domain. GitHub Actions records the Pages deployment and Website browser QA separately.
- The site serves static HTML, CSS, JavaScript and downloads. Public tools require no account. There is no application server, customer database, checkout or registration in this repository.
- Project inquiries post to FormSubmit, which delivers to the contact inbox after recipient activation. The contact page also offers a direct email link. Google Analytics and Google Fonts support measurement and typography. Keep the domain, DNS and inbox accounts recoverable through the current account owners.

## Releases and recovery

1. Open a pull request. Let Website browser QA run the credential scan, static launch audit and Chromium checks at 390, 768 and 1440 pixels. For local static checks, run `node scripts/launch-audit.mjs` with Node 22 from the repository root.
2. After merge, confirm the Pages deployment succeeded for the intended commit. Open the homepage, contact and resources pages, and the affected routes. Verify the contact form destination, direct email fallback and confirmation page without submitting an inquiry.
3. For a bad release, revert the specific commit through the normal GitHub workflow. Confirm Pages published the revert and repeat the affected live checks. For domain or TLS failures, check GitHub Pages domain status, provider incidents and DNS before changing records.
4. For missing inquiries, check FormSubmit activation, inbox delivery and spam filtering. Use the existing direct email fallback during a provider incident. After an inbox or form configuration change, have the inbox operator confirm one clearly labeled test arrives and the confirmation page loads. Source rollback covers the website. Inquiry records live in the mailbox and follow its backup and retention settings.

## Cost and operating signals

Use GitHub Actions and Pages for build and publishing failures. Check existing analytics for sustained traffic changes and the contact inbox for delivery or spam failures. Investigate failed releases, repeated inquiry delivery failures, or provider quota warnings. Static pages and browser tools do not incur application API or database charges. Domain renewal, mailbox terms, FormSubmit usage and any GitHub account charges depend on provider settings. Verify current plans, renewal dates, quotas, and billing controls in the existing accounts before changing them. The repository cannot establish account-level spend limits. Keep the honeypot and direct email path working. Review spam trends before adding friction to every inquiry.

| Active customers | What to measure before changing the system |
| --- | --- |
| 10 | Track inquiry delivery and response time. Investigate any confirmed lost inquiry immediately. |
| 100 | Track the inbox backlog. Review routing if more than five qualified inquiries remain unanswered for two business days. |
| 1,000 | Compare monthly traffic and submissions with verified provider quotas. Review capacity at 80% of a quota or earlier if throttling occurs. |
| 10,000 | Measure peak traffic, Pages bandwidth and inquiry workload. Consider a hosting or workflow change if measured traffic or work repeatedly exceeds verified provider capacity or the response target. |

These are review triggers. Active customer count alone does not establish static-site traffic or lead volume.
