# Dhrudhi Labs - Next.js Landing Page

A modern, animated, and fully responsive landing page for Dhrudhi Labs built with Next.js, Tailwind CSS, and Framer Motion.

## ✨ Features

- **Hero Section**: Fullscreen gradient background with animated particles, typewriter animation, and rotating app mockups
- **Values Section**: 3D tilt cards showcasing core values (Accessibility, Scalability, Security)
- **Impact Section**: Animated counters with testimonial carousel
- **Responsive Design**: Optimized for all device sizes
- **Accessibility First**: WCAG compliant with reduced motion support
- **Performance Optimized**: Using Next.js 15, optimized images, and lazy loading

## 🚀 Tech Stack

- **Framework**: Next.js 15 with TypeScript
- **Styling**: Tailwind CSS with custom animations
- **Animations**: Framer Motion for smooth interactions
- **Icons**: Lucide React
- **Fonts**: Inter (Google Fonts)

## 📦 Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```

3. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js 13+ app directory
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Homepage
├── components/
│   ├── sections/          # Page sections
│   │   ├── Hero.tsx       # Hero section with animations
│   │   ├── Values.tsx     # 3D tilt value cards
│   │   └── Impact.tsx     # Stats and testimonials
│   └── ui/                # Reusable UI components
├── data/
│   └── apps.ts            # App data and testimonials
├── lib/
│   └── utils.ts           # Utility functions and animations
public/
└── images/                # Static images and assets
```

## 🎨 Customization

### Colors
Update the color scheme in `tailwind.config.ts`:

```typescript
colors: {
  primary: {
    500: '#3b82f6',  // Your primary blue
    // ... other shades
  }
}
```

### Content
- **Apps Data**: Edit `src/data/apps.ts` to update app information
- **Testimonials**: Modify testimonials array in the same file
- **Stats**: Update the stats array with your metrics

## 🌟 Components Overview

### Hero Section
- Animated gradient background with particles
- Typewriter effect cycling through keywords
- Floating phone mockup with rotating screenshots
- Call-to-action buttons with hover effects

### Values Section
- 3D tilt cards on hover
- Gradient icon backgrounds
- Animated feature lists
- Staggered entrance animations

### Impact Section
- Animated counter components
- Testimonial carousel with fade transitions
- Background blur effects
- Responsive stat grid

## 📱 Responsive Design

The website is fully responsive with breakpoints:
- **Mobile**: 320px - 768px
- **Tablet**: 768px - 1024px
- **Desktop**: 1024px+
- **Large**: 1280px+

## ♿ Accessibility

- **WCAG 2.1 AA compliant**
- **Keyboard navigation**
- **Screen reader support**
- **Reduced motion support**
- **High contrast support**
- **Focus indicators**

## 🚀 Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Connect to Vercel
3. Deploy automatically

### Manual Build
```bash
npm run build
npm run start
```

## How pages are generated and refreshed (Dhrudhi Picks)

`/picks` is pre-rendered at build time so search engines get full HTML. Nothing runs on a server: the site is still a static export on Firebase Hosting (Spark/free tier, no Cloud Functions, no SSR).

**Build steps** (`npm run build`):

1. `scripts/picks/fetch-deals.mjs` reads every `PUBLISHED` doc in Firestore `publishedDeals` through the public REST API (same read the browser does, pages of 50, no service account) and the previous build's `https://dhrudhi.in/picks/deals-index.json`. It writes `.picks-data/snapshot.json` (git-ignored).
2. `next build` renders from that snapshot (`src/lib/deals/picksSnapshot.ts` + `picksLifecycle.ts`):
   - `/picks/`: the newest deals in the HTML; filters and "Load more" run in the browser on the same list (no Firestore reads).
   - `/picks/deal/<slug>-<dealId>/` for every deal with a price: H1, price, MRP, discount, store, category, "Last checked … IST", image, store button (`rel="sponsored"` only for affiliate links), disclosure, related deals, breadcrumb, Product/Offer + BreadcrumbList JSON-LD.
   - `/picks/category/<slug>/` and `/picks/store/<slug>/`: indexed only with 5+ live deals, otherwise `noindex`.
   - `sitemap.xml` (indexable pages only, with `lastmod`), `robots.txt`, `/picks/deals.rss` (latest 30), `/picks/deals-index.json` (lifecycle state), `/picks/deal-paths.json` (old `?id=` links → new URL).
3. `scripts/verify-prod-out.mjs` and `scripts/picks/verify-seo.mjs` fail the build if any deal page lacks a title, canonical, price, last-checked time or valid JSON-LD, if list pages break the 5-deal rule, or if the sitemap lists a page it shouldn't.

**Expired deals:** a deal that was live in an earlier build and is no longer `PUBLISHED` (or is past `expiresAt`) keeps its page for 30 days with a "No longer available" banner, `noindex`, no store button, no Product markup and only a "last seen" price. After 30 days it drops out of the build and the URL returns the 404 page, which suggests live deals.

**Old links:** `/picks/deal/?id=<doc id>` (used in WhatsApp posts) still works. When the deal has a pre-rendered page, the browser is sent to the new URL.

**Refresh schedule** (`.github/workflows/firebase-hosting-merge.yml`, "Production Deployment"):

- every 3 hours (cron `17 */3 * * *`, UTC; 05:47, 08:47 … IST), on every merge to `main`, and on demand.
- Manual run: GitHub → Actions → Production Deployment → Run workflow (branch `main`), or
  `gh api repos/dhrudhi/Dhrudhi-Main-Site/actions/workflows/firebase-hosting-merge.yml/dispatches -f ref=main`
- From the collector or any script with a token that can write to the repo:
  `gh api repos/dhrudhi/Dhrudhi-Main-Site/dispatches -f event_type=picks-refresh`
- GitHub pauses scheduled workflows after 60 days without commits to the repo; re-enable it from the Actions tab if that happens.

Cost: GitHub Actions is free for public repos; each build reads about one Firestore doc per published deal (well under the free 50k reads/day); Hosting serves small HTML files. Set Hosting → Release storage settings to keep about 5 versions so frequent deploys don't fill storage.

**Local build:** `npm run build` needs network access to Firestore. Offline, `PICKS_SNAPSHOT=skip npm run build` builds without deal pages (the listing then loads deals in the browser as before). `PICKS_STATE_URL=none` ignores the live deals index.

**Indexing switch:** `/picks` stays `noindex` (and disallowed in robots.txt) until the GitHub variable `NEXT_PUBLIC_PICKS_NOINDEX` is set to `false`.

**Search Console and Bing verification:** set the GitHub variables `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` (the `content` value of each meta tag) and re-run the deployment; the tags are added to every page's `<head>`. Then:

1. Google Search Console → Add property → URL prefix `https://dhrudhi.in/` → HTML tag → copy the `content` value into `GOOGLE_SITE_VERIFICATION` → run the workflow → Verify. (Alternatively a Domain property verified by DNS TXT record covers all subdomains.)
2. Search Console → Sitemaps → submit `https://dhrudhi.in/sitemap.xml`.
3. Bing Webmaster Tools → Add site → HTML meta tag → copy the `content` value into `BING_SITE_VERIFICATION` → run the workflow → Verify (or import the site from Search Console) → submit the same sitemap.

## 🔧 Development Commands

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
```

## 📞 Support

For questions or support:
- **Email**: support@dhrudhi.in
- **Website**: [dhrudhi.in](https://dhrudhi.in)

---

Built with ❤️ by the Dhrudhi Labs team
