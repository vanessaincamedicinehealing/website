# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

The static website for Inca Medicine at incamedicine.com.au: hand-written HTML pages at the repo root, one `styles.css`, one `script.js` and images in `assets/`. There is no build step, package manager or test suite.

This repository is public. Keep internal notes, client or business details and legal discussion out of committed files, commit messages and PR text.

## Commands

```bash
python3 -m http.server 8000      # preview at http://localhost:8000 (opening index.html directly breaks the root-relative links)
node --check script.js           # syntax check
```

## Deploying

A push to `main` runs `.github/workflows/deploy-godaddy.yml`, which uploads to GoDaddy Managed WordPress over SFTP (secrets `SFTP_USERNAME`, `SFTP_PASSWORD`). Things that matter:

- It uploads only the root `*.html`, `styles.css`, `script.js`, `robots.txt`, `sitemap.xml` and `assets/` (except `*.png`). Markdown files and `docs/` are never published.
- It never deletes. A file removed from the repo stays online until someone deletes it on the server by hand.
- It rewrites the CSS and JS links to `styles.css?v=<commit>` at upload time. Don't add version strings yourself.
- GoDaddy's CDN caches pages for 31 days and ignores `.htaccess`. After uploading, the workflow tries `wp wpaas cache flush` over SSH, then warns if the live homepage still shows an older version. If that warning appears, flush by hand: Hosting Settings > Flush Cache > Flush Now.
- PNGs in `assets/` are source originals. Pages must reference `.webp` or `.jpg`.

## How the pages fit together

- There are no templates or includes. The header nav, footer (including the Code of Conduct, Complaints and Privacy links) and the biography block are copied into every page. A change to any of them means editing every `*.html` file the same way.
- When adding a page, also add it to `sitemap.xml`, the nav or "Keep reading" lists where it belongs, and `resources.html` if it is an article.
- New articles copy the structure of `what-is-a-qero-paqo.html`: meta, canonical and Open Graph tags plus Article JSON-LD in the head, and the `service-*` classes from `styles.css`.
- `code-of-conduct.html` and `complaints.html` reproduce NSW Health documents word for word, typos included, with the PDFs in `assets/`. Don't edit their wording.
- Bookings go to Acuity Scheduling (the link on every "Book" button) and messages to WhatsApp. Prices and durations live in Acuity, not on the site.
- `script.js` runs the mobile menu and the session times. An element with `data-session-day` (0 to 6, Sunday is 0) and `data-session-time` (`HH:MM`, Sydney time) keeps its static Sydney text and gains the visitor's local time. The script uses Sydney's UTC offset on the session date, so daylight saving changes are handled.

## Content rules

`PRODUCT.md` (who the site is for and what it may say) and `SEO.md` (keywords and compliance notes) govern all copy. In short:

- No drug imagery, and no offering or promoting controlled substances.
- No health outcome claims, and no naming medical conditions as treatable.
- Keep the "not medical or mental health care" wording and the 000 and Lifeline lines.
- Biography and lineage text stays as written unless Vanessa supplies a change.
- Research claims in articles must come from the cited abstract, with DOI links.
- Write plainly for international readers; new copy avoids em and en dashes.

`docs/listings.md` holds ready-to-paste directory and Google Business Profile copy that mirrors the site. Update it when the facts it repeats change.
