# landingpage-publisher

WordPress theme and Texas pension checker for Aurevia Retirement.

- `theme/aurevia/`: block theme, starter content and the `[aurevia_checker]` shortcode
- `theme/aurevia/assets/trs-rules.js`: Texas TRS eligibility rules, with sources
- `tests/`: tests for those rules (`node --test`)
- `build.sh`: runs the tests and builds `dist/aurevia.zip`

## Install

1. Run `./build.sh`.
2. In WordPress, go to Appearance > Themes > Add New > Upload Theme and upload `dist/aurevia.zip`. Activate it.
3. Go to Appearance > Aurevia setup and select **Create starter pages**. This never overwrites existing pages.
4. Fill in the `TO DO` notes in the draft pages, then publish them. Menus link to a page only once it is published.

## Publish a rule change

Write a normal post, pick the state as its category and add the tag **Rule changed**. It then shows on both the News and What changed pages.

## When TRS rules change

Update `trs-rules.js` and its tests together, change the "checked" date, and update the glossary and the home page table.
