# landingpage-publisher

The Aurevia Retirement website: a static site with a Texas TRS retirement date checker, hosted on Cloudflare.

Merging to `main` publishes the site. Every pull request gets its own preview link from Cloudflare.

## Publish a news story

Add a file to `src/posts/`, such as `trs-payment-dates.md`. The file name becomes the web address.

```
---
title: Your headline
date: 2027-01-15
topics: Texas
rule_changed: true
summary: One sentence for the news list.
---

Write the story here in Markdown.
```

- `rule_changed: true` also lists the story on the What changed page. Leave it out for other news.
- `draft: true` keeps a story or page off the site. Remove that line to publish it.
- The build stops if a published page still has `[TO DO` or `[DRAFT` notes in it.

## Where things are

- `src/pages/`: glossary, about, privacy and other pages
- `src/home.html`, `src/checker.html`: home page sections and checker form
- `src/assets/trs-rules.js`: Texas TRS eligibility rules, with sources
- `tests/`: tests for those rules
- `build.js`: turns `src/` into `dist/`, with sitemap, news feed and search data
- `wrangler.jsonc`: Cloudflare settings

## WordPress theme

`theme/aurevia/` is a WordPress version of the same design, kept in case the site moves to WordPress. It is not part of the Cloudflare site. `build.sh` packages it as `dist/aurevia.zip`.

## Run it on your computer

`npm install`, then `npm test` and `npm run preview`.

## When TRS rules change

Update `trs-rules.js` and its tests together, copy the file to `theme/aurevia/assets/`, change the "checked" date, and update the glossary and the table in `src/home.html`.
