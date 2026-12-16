# शाश्वतम् (Shashvatam)

A personal collection of favourite Ramcharitmanas chaupai and dohas, shlokas and stotras, with Hindi meanings.

## Adding verses

- **One at a time:** add a Markdown file in `src/content/verses/` (copy any existing one).
- **Many at once:** write them in `intake.txt` (format explained at the top), run `npm run add`, then empty the file.

Fields: `type` (chaupai, doha, chhand, shloka, stotra, santvani), `title`, `source`, `kand` (bal, ayodhya, aranya, kishkindha, sundar, lanka, uttar), `location`, `meaning`, `words` (शब्दार्थ), `order`. The verse text goes below the front matter, one line per line; a blank line starts a new stanza. `note` is hidden on the site but visible in this public repo, so keep private notes elsewhere.

## Running

```sh
npm install
npm run dev     # local preview at http://localhost:4321
npm run build   # static site in dist/
```

Live at https://shashvatam.raxp.workers.dev (Cloudflare Workers; `wrangler.jsonc` serves `dist/`, auto-deploys on every push to main).
