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

## Accounts, gallery and admin (Supabase)

Sign-up, log-in, the online gallery and the admin panel run on [Supabase](https://supabase.com). Until it is connected, only guest mode works and gallery posts stay on the device.

1. Create a free project at https://supabase.com.
2. Open the SQL editor and run [`supabase/schema.sql`](supabase/schema.sql). It creates profiles (with roles), gallery posts, the public `flowers` photo bucket and all access rules.
3. Copy `.env.example` to `.env.local` and fill in the project URL and anon key (Project Settings → API).
4. Restart `npm run dev`.

**Guest mode**: every tool works on the device; posting to the gallery needs an account.

**Admin**: open the app, tap **Admin login** on the sign-in screen (or go to `/#admin`). To make your own account an admin, sign up normally, then run this in the Supabase SQL editor with your email:

```sql
update public.profiles set role = 'admin'
  where id = (select id from auth.users where email = 'you@example.com');
```

Admins can delete any gallery post and promote or demote other accounts. The admin role is checked by the database, so it cannot be granted from the app.

## Themes and languages

Settings → Theme picks a season wallpaper (Auto follows the current season for your hemisphere). Settings → Language switches the interface between English, Hindi, Mandarin, Japanese, Korean, French, German, Italian, Spanish and Portuguese. Flower names, growing tips and the weed guide stay in English. Translations are machine-quality and should be checked by native speakers.

Wallpaper photos are from [Unsplash](https://unsplash.com) (Unsplash License): Ty Fiero (forest), Maud Bocquillod (spring), Kristaps Ungurs (summer), Johannes Plenio (autumn), Kevin Mueller (winter).
