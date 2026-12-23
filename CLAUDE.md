# House rules for Lakeview Labs projects

This repo was created from caseyhudetz/lab-template. Follow these rules for every change.

## Shape of the project
- One standalone file: `public/index.html`. All CSS and JS inline. No build step, no framework, no npm packages, no bundler.
- No Worker script and no `main` entry in `wrangler.jsonc`. Cloudflare serves `public/` as static assets. Only add a Worker script if the app truly needs a server (secrets, cron, writes).
- No secrets in the HTML. If a key is needed, stop and say so before writing any code.
- Deploys happen automatically on push to `main` via Cloudflare Workers Builds. Never run `wrangler deploy` manually.

## First task on a fresh repo
1. Set `name` in `wrangler.jsonc` to the repo name.
2. Replace the placeholder title, description and content in `public/index.html`.
3. Update `README.md` with a two sentence description of what the app does.
4. Remind Casey to add the new app to the Lakeview Labs index page (lakeview-labs repo).

## Data
- Chicago open data comes from the Chicago Data Portal (Socrata SODA API). Filter to East Lakeview / Ward 44 where relevant. Call it directly from the browser and cache in `localStorage` where it helps.
- Handle empty results and fetch failures with a plain sentence that says what happened and what to do.

## Design
Every app uses the Lakeview design system, so they read as one family. Do not pick a new palette or typeface.
- The shared styles are the block between `lakeview:start` and `lakeview:end` at the top of the `<style>` in the page. The source is `design/lakeview.css` in `caseyhudetz/lab-template`. Never edit the copy in an app. To pull the latest, replace the block with the current source (`node design/sync.mjs` does it in a repo that has the script).
- Start from what is there: `lv-bar` with the app's short name in `lv-name`, then `lv-btn`, `lv-seg`, `lv-field`, `lv-card`, `lv-tag`, `lv-note`, `lv-sheet`, `lv-mapbtn` and `lv-foot`. Write app CSS below the block and use the variables. No raw hex values, except colors that belong to the data itself.
- Black and white, plus one strong color per app. The color is the line under the header, the main button, key numbers and live markers. No tints, no pastels, no bright reds and no mark after the name. Set it with `<html data-app="name">`; the list is in `design/lakeview.css`. A new app adds one line there.
- `--hot` is the app's accent, for the primary action and live markers. Selected controls are `--ink`. `--alert` is for errors, late and missing, and is the same in every app.
- Data runs `--data-1` (high), `--data-2`, `--data-3` (low), always with a key. Maps the app draws itself use the `--map-` colors.
- Big Shoulders Display for names, titles and big numbers. Public Sans for everything people read. IBM Plex Mono for counts, dates and IDs only.
- Every map app follows one order: name and share button, one plain question, address search with a locate button, map with its key underneath, one big number, where it happens most, one main action, then details and links to the other apps. The classes are under "page layout" in `design/lakeview.css`. Controls that change the map, like a timeline, sit right under the key. Address search, locate and share come from `design/lakeview.js`: put `/* lakeview-js:start */ /* lakeview-js:end */` in the page's script, run the sync, then call `lvPage`.
- Light only. Rounded corners. One shadow, for things that float.
- Beyond its color, what makes an app its own is its data, its map and its one memorable idea.
- If something is missing, add it to `design/lakeview.css` in `lab-template` first, then use it.
- Mobile first. Casey often opens these on a phone. Test the layout at 390px wide before anything else.
- Respect `prefers-reduced-motion`. Visible focus states. Real contrast. Tap targets 44px.

## Writing
- Plain, conversational, sentence case. No em dashes. No Oxford comma.
- Buttons say what they do. Errors say what went wrong and how to fix it.
- Empty states invite an action.

## Workflow
- Small commits with a clear message. Push to `main` when the change is ready to ship.
- Do not create extra files unless the app genuinely needs them. One HTML file is the goal.
