# XFlora

A planning app for florists and flower growers, built as an installable web app (PWA).

- **Calendar** – pick a date and see the best flowers to plant, what is in season to cut and sell, and what to plant next in each bed.
- **Identify** – take a photo to identify a plant, weed or disease with [Pl@ntNet](https://my.plantnet.org). Harmful weeds are flagged with control tips.
- **Plan** – track plantings by bed, with expected first-cut dates and follow-on crop suggestions.
- **Notes** – field notes with photos, tags and search.
- **Weeds** – guide to common weeds, diseases and pests in cut-flower beds.

## Run

```bash
npm install
npm run dev
```

Build for production with `npm run build`; the output goes to `dist/`.

## Photo identification

1. Create a free account and API key at https://my.plantnet.org.
2. In your Pl@ntNet account settings, add your site's domain (and `localhost` while developing) to the authorized domains.
3. Paste the key into XFlora → Settings. The key is stored only in your browser.

Data (plan, notes, settings) is stored in the browser's localStorage. Use Settings → Export to back it up.

The planting calendar is written for the northern hemisphere; choose "Southern" in Settings to shift it by six months.
