# Trans Thrive

An uplifting, privacy-first monthly digital magazine curating positive news, community milestones, art, media representation, and everyday joy for transgender and non-binary people.

Built with **React**, **TypeScript**, **Tailwind CSS**, and a **Vercel-ready Serverless API** that automatically refreshes its curated edition once per month with zero databases and zero user tracking.

---

## Core Principles

- **Strictly Positive & Affirming**: Highlights celebratory news, creative milestones, community wins, and style/wellness resources across Transfeminine (MtF), Transmasculine (FtM), Non-Binary, and Community-Wide perspectives.
- **Automated Safety & Safe-For-Work Filtering**: Server-side filtering in `/api/monthly-feed.ts` excludes distressing news, anti-trans political hostility, hate speech, rage-bait, nudity, and explicit adult content before stories reach the browser.
- **Zero-User-Storage UK GDPR Architecture**: Uses no cookies, `localStorage`, `sessionStorage`, user accounts, IP logging, or third-party analytics. Perspective filters, keyword search, and saved Reading List bookmarks live strictly in temporary page memory and clear when you leave.
- **Automatic Monthly Refresh**: Served via `/api/monthly-feed` with `Cache-Control: public, s-maxage=2592000, stale-while-revalidate=86400` and a scheduled monthly Vercel Cron trigger on the 1st of every month.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Typography**: Playfair Display & Plus Jakarta Sans
- **Backend / Serverless**: Vercel Serverless Function (`/api/monthly-feed.ts`) + Express local/container server (`server.ts`)
- **Deployment**: Vercel (`vercel.json` headers, monthly cron, and SPA routing)

---

## Project Structure

```text
├── api/
│   └── monthly-feed.ts        # Monthly aggregator, positivity & SFW filter, fallback edition
├── src/
│   ├── assets/images/         # Curated editorial photography assets
│   ├── components/
│   │   ├── AboutPrivacyModal.tsx
│   │   ├── EditionBanner.tsx
│   │   ├── FilterBar.tsx
│   │   ├── Footer.tsx
│   │   ├── Header.tsx
│   │   ├── SpotlightCard.tsx
│   │   └── StoryCard.tsx
│   ├── types/
│   │   └── feed.ts            # Shared TypeScript types
│   ├── utils/
│   │   └── urlSafety.ts       # URL validation & perspective label helpers
│   ├── App.tsx                # In-memory state, filtering, & editorial grid
│   ├── index.css              # Tailwind CSS v4 theme configuration
│   └── main.tsx
├── index.html
├── package.json
├── server.ts                  # Local & production Express + Vite server
└── vercel.json                # Edge cache headers, monthly cron, SPA rewrites
```

---

## Getting Started

### Prerequisites

- Node.js 22+
- npm

### Installation & Local Development

```bash
npm install
npm run dev
```

The app and `/api/monthly-feed` endpoint will run locally on `http://localhost:3000`.

### Typecheck & Production Build

```bash
npm run lint
npm run build
npm start
```

---

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the repository into [Vercel](https://vercel.com/).
3. Vercel automatically detects Vite for the frontend and deploys `/api/monthly-feed.ts` as a serverless function using the cache headers and monthly cron (`0 6 1 * *`) defined in `vercel.json`.

---

## Creator & Contact

Created by **Emma Hicks**

- [LinkedIn](https://www.linkedin.com/in/emmahicks01)
- [myGwork](https://www.mygwork.com/en/members/professionals/emma-hicks/detail)
- [Personal Website](https://emma-on-github.github.io/)
