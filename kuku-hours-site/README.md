# KUKU × SEDA — Hours Tracker

A tiny shared hours tracker for Sahar & Artin. One page, one URL. Data is stored
in **Netlify Blobs** — storage that belongs to this site on your own Netlify
account. No database, no third-party services, free tier.

## What's in here

```
index.html                    ← the whole app (KUKU-branded)
netlify/functions/hours.mjs   ← tiny backend: reads/writes the shared data
netlify.toml                  ← tells Netlify where the function lives
package.json                  ← one dependency (@netlify/blobs)
```

## ⚠️ One thing to know before deploying

**Plain drag-and-drop (Netlify Drop) will NOT work for this site.** Drag-and-drop
only serves static files — it can't install the function's dependency, so saving
would silently fail. Use either of the two paths below (both are easy, both free).

## Deploy — Option 1: GitHub (recommended, no tools needed on your computer)

1. Go to github.com → New repository → name it `kuku-hours` (private is fine).
2. Click "uploading an existing file" and drag ALL the files/folders in this
   package into it (keep the folder structure — `netlify/functions/hours.mjs`
   must stay nested). Commit.
3. In Netlify: **Add new site → Import an existing project → GitHub** → pick
   `kuku-hours`. Leave all build settings as-is (no build command needed).
   Deploy.
4. Done. Your site is live at `something.netlify.app`. Netlify installs the
   dependency and wires the function automatically.

Bonus: any future edit (e.g. changing the rate) is just editing the file on
GitHub — Netlify redeploys automatically.

## Deploy — Option 2: Netlify CLI (if you prefer the terminal)

```bash
npm install -g netlify-cli
cd kuku-hours-site        # this folder
npm install
netlify login
netlify init              # create & link a new site
netlify deploy --prod
```

## Optional but recommended: add a PIN

The page is on a public URL and it's pay-related data, so lock it:

1. In Netlify: **Site configuration → Environment variables → Add a variable**
2. Key: `APP_PIN` · Value: any code you and Sahar agree on (e.g. `4417`)
3. Redeploy (Deploys → Trigger deploy).

The site will now ask for the PIN before showing or accepting anything. The
check happens server-side, so it's real protection, not decoration. No PIN set =
site stays open.

## How pay logic works in the app

- **SEDA + Foodie hours** → billable at the rate ($20/hr).
- **Festival hours** → billable at $20/hr **only if Festival package = A**.
  On **Package B** they're tracked but not billed hourly (pay comes from
  per-event commission, which lives in the Festival Sourcing Tracker, not here).
- The A/B toggle on the page is shared — set it once, both of you see it.

## Day-to-day

- **Sahar** bookmarks the URL on her phone, logs each session (~10 seconds),
  and taps "Copy weekly summary" on Fridays to text Artin.
- **Artin** opens the same URL anytime to see the live log and totals.
- **Backups:** tap "Export CSV" monthly and keep the file. (Blobs data persists
  across redeploys, but pay records deserve a copy.)

## FAQ

**Where exactly does the data live?** In a Netlify Blobs store named
`kuku-hours` attached to this site, in your Netlify account. Redeploys don't
touch it.

**Can we both edit at once?** Fine in practice for two people. (Technically
last-write-wins if two saves land in the same instant — a non-issue at this
scale.)

**What if the page shows a red "can't reach storage" banner?** The functions
aren't deployed — you're probably on a drag-and-drop deploy. Redeploy via
Option 1 or 2.
