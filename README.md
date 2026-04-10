# OG Checker

A free, open-source Open Graph tag previewer. Paste any URL and instantly see how it will look when shared on Twitter/X, LinkedIn, WhatsApp, and Facebook - along with a score, specific fix suggestions, and a full raw tag inspector.

**Live at:** [ogchecker.vercel.app](https://ogchecker.vercel.app)

---

## What it does

When you share a link on social media, platforms read special HTML tags called Open Graph (OG) tags to build the preview card - the image, title, and description you see before clicking. If these tags are missing, wrong, or poorly formatted, your link looks broken or unprofessional.

OG Checker solves this by:

- Fetching any URL server-side (bypassing browser CORS restrictions)
- Extracting all OG and Twitter Card meta tags from the HTML
- Rendering pixel-accurate mock preview cards for each platform
- Scoring the result out of 100 with a letter grade (A-D)
- Showing exactly what is missing and how to fix it
- Displaying all raw extracted tags in a collapsible inspector

---

## Features

- **4 platform previews** - Twitter/X, LinkedIn, WhatsApp, Facebook
- **Scoring engine** - 9 checks, 100 point scale, A/B/C/D grade
- **Fix suggestions** - specific, actionable messages for every failed check
- **Raw tag inspector** - collapsible panel showing every extracted tag with one-click copy
- **Frontend URL validation** - validates domain, TLD, and protocol before hitting the backend
- **Redirect handling** - follows up to 5 redirects to reach the final page
- **Partial HTML fetch** - stops downloading after 500kb (only the `<head>` is needed), keeping responses fast
- **Rate limiting** - 20 requests per IP per minute
- **No login, no database, no tracking** - completely stateless

---

## Tech stack

| Layer         | Technology              |
| ------------- | ----------------------- |
| Framework     | Next.js 16 (App Router) |
| Language      | TypeScript              |
| Styling       | Tailwind CSS            |
| HTML parsing  | Cheerio                 |
| HTTP fetching | Native fetch (Web API)  |
| Deployment    | Vercel                  |

No external database. No auth. No paid APIs. Runs entirely on Vercel's free tier.

---

## Architecture

```
         User types URL
               │
               ▼
Frontend validation (lib/validateUrl)
  - checks protocol, domain, TLD
  - never hits backend if URL is invalid
               │
               ▼
GET /api/check?url=...  (app/api/check/route.ts)
  - rate limit check (20 req/min per IP)
  - normalize URL (add https:// if missing)
               │
               ▼
fetchHTML()  (lib/fetcher.ts)
  - native fetch with Twitterbot user-agent
  - 8 second timeout
  - follows redirects (max 5)
  - reads only first 500kb of response
              │
              ▼
parseOGData()  (lib/parser.ts)
  - cheerio loads the HTML
  - extracts all og: and twitter: meta tags
  - resolves relative image URLs to absolute
  - falls back to <title> and meta description if OG tags missing
              │
              ▼
scoreOGData()  (lib/scorer.ts)
  - runs 9 checks against the parsed data
  - each check has a points value, pass/fail, and a fix message
  - calculates total score and letter grade
              │
              ▼
API returns PreviewResult JSON
              │
              ▼
Frontend renders:
  - ScoreCard (grade, progress bar, checklist)
  - TwitterCard, LinkedInCard, WhatsAppCard, FacebookCard
  - RawTags (collapsible inspector)
```

---

## Folder structure

```
og-checker/
├── app/
│   ├── api/
│   │   └── check/
│   │       └── route.ts        # API route - wires fetcher, parser, scorer
│   ├── globals.css              # Tailwind base styles
│   ├── layout.tsx               # Root layout with SEO metadata
│   └── page.tsx                 # Main page - input, results, all UI state
│
├── components/
│   ├── cards/
│   │   ├── TwitterCard.tsx      # Twitter/X preview card
│   │   ├── LinkedInCard.tsx     # LinkedIn preview card
│   │   ├── WhatsAppCard.tsx     # WhatsApp preview card
│   │   ├── FacebookCard.tsx     # Facebook preview card
│   │   └── index.ts             # Export all cards from one file
│   ├── ScoreCard.tsx            # Grade, score bar, checks list
│   └── RawTags.tsx              # Collapsible raw tag inspector
│
├── lib/
│   ├── fetcher.ts               # Fetches HTML from a URL
│   ├── parser.ts                # Extracts OG tags from HTML using cheerio
│   └── scorer.ts                # Scores parsed OG data, returns grade
│
├── types/
│   └── og.ts                    # All TypeScript interfaces
│
└── public/                      # Static assets
```

---

## Scoring system

The scorer runs 9 checks and returns a score out of 100 with a letter grade.

| Check                 | Points | What it validates                         |
| --------------------- | ------ | ----------------------------------------- |
| og:title exists       | 15     | Most critical tag                         |
| og:title length       | 10     | Should be 40-95 chars                     |
| og:description exists | 15     | Required for good previews                |
| og:description length | 10     | Should be 60-200 chars                    |
| og:image exists       | 20     | Without this, platforms show a grey blank |
| og:image aspect ratio | 10     | Should be 1.91:1 (1200x630px)             |
| twitter:card exists   | 10     | Controls Twitter card type                |
| og:url exists         | 5      | Canonical URL declaration                 |
| og:site_name exists   | 5      | Brand name in preview                     |

**Grades:** A (85-100) · B (65-84) · C (40-64) · D (0-39)

---

## Running locally

```bash
# Clone the repo
git clone https://github.com/sayyed-musab/og-checker.git
cd og-checker

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

No environment variables needed - everything works out of the box.

---

## Deployment

The project is designed to deploy to Vercel in one click.

```bash
npm install -g vercel
vercel
```

Or connect your GitHub repo to Vercel and it auto-deploys on every push to `main`.

---

## Contributing

Contributions are welcome. Some ideas if you want to help:

- Add more platform previews (Telegram, Discord, Slack)
- Add OG image dimension validation by actually fetching the image
- Add a "compare two URLs" mode
- Add support for checking multiple URLs in bulk
- Improve bot detection bypass for Cloudflare-protected sites
- Add a browser extension version

To contribute:

1. Fork the repo
2. Create a feature branch - `git checkout -b feat/your-feature`
3. Commit your changes - `git commit -m "feat: your feature"`
4. Push and open a Pull Request

---

## License

MIT - free to use, modify, and distribute.

---

Built by [Musab Sayyed](https://github.com/sayyed-musab)
