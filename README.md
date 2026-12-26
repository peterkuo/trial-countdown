# Trial Countdown

A calm, local-only free trial tracker for iPhone, iPad, Android phones and tablets, and desktop browsers. Log trial end dates, renewal prices, and cancel links, then export a standard **2-day advance `.ics` calendar reminder** in one tap.

- **Planned URL**: `https://peterkuo.github.io/trial-countdown/` (pending GH publisher release)
- **Status**: `v001 · Beta` (English + Traditional Chinese UI; all 18 public directory names ready)

## Key features

- **Sample trials out of the box**: Four editable sample trials load on first visit so you can test countdown states, cancellation toggling, and `.ics` export immediately.
- **One-tap RFC 5545 `.ics` export**: Export an individual trial reminder or batch-export every active trial into a single `.ics` file. Defaults to 2 days before billing at **09:00 AM local time**, with the cancel link and note inside. Past reminder dates are automatically moved to today so alerts are not silently skipped.
- **Accurate currency totals**: Groups active renewal amounts by currency (never mixes currencies) and formats `TWD` explicitly as `NT$`.
- **Safe editing & Undo**: Mark trials canceled or delete them with a 4.5-second Top Layer Undo toast. Cancel URLs allow `http://` and `https://` only.
- **JSON backup & restore**: Export your full list as JSON and import it back anytime (schema-validated and merged safely by ID).
- **Offline ready**: Works completely offline as an installed PWA or downloaded standalone HTML file (`Ctrl+S` / `⌘S` or **? → Download offline HTML**).

## Page views & privacy

Everything you enter stays in your browser's `localStorage`. No account, no cloud sync, no ads, and no runtime external CDN dependencies.

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/trial-countdown/` with a fixed title and random cache buster. URL parameters, fragments, trial names, prices, and links are never sent. Local previews, offline launches, and downloaded HTML files skip counting.

## Updates and offline use

Browser tabs check for a new release when opened or reloaded online. Installed home screen apps keep a separate copy and only update when you choose **? → Check for updates and install**. Downloaded offline HTML files stay fixed on their version even when online; download again to upgrade.

For iPhone and iPad, open in Safari → **Share** → **Add to Home Screen** (enable **Open as Web App** if shown). For Android, open in Chrome → **⋮** → **Install** or **Add to Home screen**.

## Development

Requires Node.js 22.15+ (or 24+) and Git.

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

`tools/icons.mjs` generates the original minimalist calendar countdown PNG icons (`180`, `192`, `512`). Do not overwrite custom artwork without intent. `offline.html` is built by `tools/offline.mjs` (invoked by `prepare-preview.mjs`) and committed alongside source files.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
