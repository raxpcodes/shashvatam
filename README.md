# शाश्वतम् (Shashvatam)

A personal collection of favourite Ramcharitmanas chaupai and dohas, shlokas and stotras, with Hindi meanings.

## Adding verses

- **One at a time:** add a Markdown file in `src/content/verses/` (copy any existing one).
- **Many at once:** write them in `intake.txt` (format explained at the top), run `npm run add`, then empty the file.

Fields: `type` (chaupai, doha, chhand, shloka, stotra, santvani), `title`, `source`, `kand` (bal, ayodhya, aranya, kishkindha, sundar, lanka, uttar), `location`, `deity`, `themes`, `meaning`, `note` (private, never shown), `favourite`, `order`. The verse text goes below the front matter, one line per line.

## Running

```sh
npm install
npm run dev     # local preview at http://localhost:4321
npm run build   # static site in dist/
```

Deployed on Cloudflare Pages: build command `npm run build`, output directory `dist`.
