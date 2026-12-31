> **Note:** The Node.js tools (scripts/, tools/, package.json, dist/) have been removed. This is now a plain static site: open index.html or upload this folder to any web host. npm commands mentioned below no longer apply.

# Golden Time Celebrations — Website Package & Developer Guide

Production-ready static website for **Golden Time Celebrations** (Luxury Wedding & Convention Hall, Mysuru, Karnataka), organized into clean **HTML, CSS, and JavaScript** files with zero backend dependencies.

---

## 1. Folder Structure

```text
golden-time-celebrations/
├── index.html                 # Semantic HTML5 markup (all 8 views + header, footer & modals)
├── css/
│   └── styles.css             # Complete design tokens, responsive layout, animations & print CSS
├── js/
│   ├── config.js              # Centralized editable config (offers, phone, WhatsApp, media, SEO)
│   └── main.js                # Routing, scroll-to-top fix, sliders, modals, validation & GSAP
├── assets/
│   ├── images/                # Place optimized real venue WebP/JPG photos here
│   │   └── PLACEHOLDER.txt
│   └── videos/                # Instructions for external video hosting (GitHub Pages guideline)
│       └── PLACEHOLDER.txt
├── robots.txt                 # Search engine crawler configuration
├── sitemap.xml                # XML sitemap template (update domain before launch)
└── README.md                  # This documentation & client handoff guide
```

> **Note:** No build step (`npm install` / Vite / Webpack) is required. You can open `index.html` directly or deploy the folder as-is to GitHub Pages or Cloudflare Pages.

---

## 2. How the Website Works

### Multi-View Architecture (8 Views in One Fast Static App)
Navigation switches seamlessly between 8 views using **History API + Hash URLs** (`#home`, `#offers`, `#hall`, `#dining`, `#facilities`, `#gallery`, `#reviews`, `#contact`):

| Route | Purpose | Key Features |
| :--- | :--- | :--- |
| `#home` | First impression & conversion | Split hero slideshow, Special Offers `01–03`, Bento space explorer, Virtual Tour preview, Split FAQ |
| `#offers` | Shareable offers landing page | All 3 packages, English/ಕನ್ನಡ walkthrough, comparison matrix, direct enquiry CTA |
| `#hall` | Celebration Hall showcase | Interactive Day vs. Night lighting slider, Lagna & Reception setups |
| `#dining` | Dining & Catering | Category tabs (`South Indian Oota`, `North Indian`, `Live Counters`, `Sweets`) + printable sample menu |
| `#facilities` | Guest comfort & logistics | Alternating rows `01–05` (Bridal suites, rooms, parking, accessibility, AC/power backup) |
| `#gallery` | Photo & Video Archive | Category filters, 100% uncovered images, full-screen Lightbox with swipe & keyboard controls |
| `#reviews` | Trust & Testimonials | Shows verified reviews from `config.js`, or an honest visit invitation until published |
| `#contact` | Visit & Directions | Google Maps embed, address, visit hours, Call Desk, Get Directions & enquiry card |

### Visual Design System (`css/styles.css`)
All colors and fonts are controlled by CSS variables inside `:root`:
- **Ivory:** `#FFFCF7` (primary page background)
- **White:** `#FFFFFF` (cards, surfaces)
- **Champagne:** `#F3E8D8` (warm contrast sections & media frames)
- **Beige:** `#E4C9B0` (Package `03` surface & dark-section accents)
- **Gold:** `#B89555` (primary buttons, borders & active indicators)
- **Gold Text:** `#8C6A30` (WCAG-accessible gold for small text on ivory/white)
- **Espresso:** `#45382F` / **Deep Espresso:** `#2E241E` (headings, Featured Package `01`, header bar, footer)
- **Fonts:** `Playfair Display` (editorial serif headings) & `Plus Jakarta Sans` (clean body text)

All photographs render **bright and uncovered** — captions, slide numbers, and status bars sit strictly outside image frames.

---

## 3. Key Features & Bug Fixes Included

1. **Instant Scroll-to-Top Fix:** Removed global `scroll-behavior: smooth` from `html`, enabled `history.scrollRestoration = 'manual'`, unlocked body scroll before navigation, and added `forceScrollTop()` inside `Router.go()` so opening any venue page always starts cleanly at the top (`y = 0`).
2. **Dynamic Sticky Header Offset (`--header-h`):** Uses `ResizeObserver` to measure the announcement bar + header height dynamically so fixed bars never cover headings on mobile or wrapped lines.
3. **Desktop Navigation & Drawer Safety:** Uses a `1180px` desktop breakpoint with `white-space: nowrap`, auto-closes the mobile drawer when resized to desktop, and marks the closed drawer `visibility: hidden` so keyboard Tab navigation stays on visible controls.
4. **Hero Quick-Offer Jumps & Smart Slideshow:** Quick links `01`, `02`, `03` scroll straight to `#home-offer-01`, `#home-offer-02`, and `#home-offer-03`. Auto-advance resets on arrow click and pauses on hover, focus, or background browser tab.
5. **Day / Night Slider Touch Fix:** Detects horizontal vs. vertical touch axis so vertical scrolling on mobile is never hijacked while dragging horizontally works smoothly. Updates `aria-valuetext` and `.pill-btn.is-active`.
6. **Virtual Tour Chapter Sync:** Updates the status bar title/timestamp cleanly on every chapter click, including when real MP4 video is connected (waits for `loadedmetadata` if needed).
7. **Placeholder Contact Protection (`isPlaceholder: true`):** Prevents broken `tel:+910000000000` or invalid `wa.me` links while final client phone numbers are pending. Instead, opens a ready-to-copy enquiry message modal.
8. **Strict Indian Mobile & Date Validation:** Normalizes and validates 10-digit Indian mobile numbers starting with `6–9` (`+91 XXXXX XXXXX`), blocks past dates (refreshed every time the modal opens), clears live errors on input, and resets the form after submit.
9. **Accessible Modals & Lightbox:** Backdrop-click close, `Escape` key closing, body scroll lock, focus trapping (`Tab` / `Shift+Tab`), safe focus restoration, touch swipe, and `ArrowLeft`/`ArrowRight` navigation.
10. **Clean Print/PDF Menu Styling:** `@media print` hides navigation, overlays, and buttons so **Print / Save PDF** exports a clean printable sample menu.

---

## 4. How to Customize the Website (`js/config.js`)

You rarely need to touch `index.html` or `js/main.js`. Open **`js/config.js`** and update:

### A. Activate Real Phone, WhatsApp & Address
```js
contact: {
  isPlaceholder: false, // <-- Change to false ONLY after entering verified numbers
  phoneDisplay: '+91 98XXX XXXXX',
  phoneHref: 'tel:+9198XXXXXXXX',
  whatsappNumber: '9198XXXXXXXX', // Country code + digits only (no +, spaces, dashes)
  address: 'Exact Street Address, Mysuru, Karnataka 570XXX',
  hours: 'Daily: 9:00 AM – 8:00 PM',
  mapEmbedUrl: 'https://www.google.com/maps/embed?pb=...',
  directionsUrl: 'https://maps.google.com/?q=...',
  googleReviewsUrl: 'https://g.page/r/...'
}
```

### B. Update Special Offers & Pricing
Edit `VENUE_CONFIG.offers`. Each item controls both the **Home page** and the **Special Offers page** automatically:
- Update `title`, `kicker`, `priceNote` (keep `"Pricing on Request"` unless the client approves exact rates), `inclusions`, `details`, `ctaLabel`, and `img`.
- **Important:** Do NOT add fake countdown timers, invented discounts, or unverified slot counts.

### C. Add Real Venue Videos (English, Kannada & Virtual Tour)
```js
media: {
  presenterVideoEn: 'https://your-cdn.example.com/offers-en.mp4',
  presenterCaptionsEn: 'https://your-cdn.example.com/offers-en.vtt',
  presenterVideoKn: 'https://your-cdn.example.com/offers-kn.mp4',
  presenterCaptionsKn: 'https://your-cdn.example.com/offers-kn.vtt',
  virtualTourVideo: 'https://your-cdn.example.com/venue-tour.mp4',
  virtualTourCaptions: 'https://your-cdn.example.com/venue-tour.vtt'
}
```
Match `tourChapters[].time` (in seconds) to the exact chapter timestamps inside your final Virtual Tour video.

### D. Add Verified Customer Reviews
Add client-approved entries to `VENUE_CONFIG.reviews`:
```js
reviews: [
  {
    name: 'Client Name / Family',
    event: 'Wedding & Reception',
    quote: 'Exact approved quote from the family.'
  }
]
```

### E. Replace Stock Images with Real Venue Photographs
1. Compress real photos to **WebP** (or optimized JPG) under ~250–350 KB each.
   - Recommended hero / hall width: `1600–1920px` (landscape 16:9 or 4:3)
   - Recommended card / gallery width: `1000–1400px`
2. Place them inside `assets/images/` (e.g., `assets/images/hall-day.webp`, `assets/images/hall-night.webp`).
3. Update the `img` / `src` paths in `js/config.js` and the static `<img>` tags in `index.html` (Explore Every Space cards, Celebration Hall Day/Night slider, Dining, Facilities).
   - **Day/Night slider tip:** Use two photographs taken from the **same camera angle** (one daytime, one evening) for an accurate comparison.

---

## 5. Video Hosting Guidelines (Important)

Do **not** commit large `.mp4` videos into a GitHub repository:
- GitHub Pages is a static site host, not a video streaming CDN.
- Large files bloat the repo and slow mobile load times.
- Host videos externally (Cloudflare R2, Bunny Stream, AWS S3 + CDN, or equivalent object storage) and paste the HTTPS URLs into `js/config.js`.
- Always export H.264 `.mp4`, compress cleanly (720p/1080p), include WebVTT (`.vtt`) subtitles, never autoplay with sound, and keep user controls enabled.

---

## 6. Deployment Guide

### Option A: Cloudflare Pages (Recommended)
1. Push the contents of `golden-time-celebrations/` to a GitHub repository (or upload the folder directly in Cloudflare Pages Dashboard -> **Direct Upload**).
2. Build command: *(leave empty)*
3. Build output directory: `/` (or `.`)
4. Connect your custom domain in **Custom Domains**.

### Option B: GitHub Pages
1. Create a GitHub repository and upload all files inside `golden-time-celebrations/` so `index.html` sits at the root of the repo.
2. Go to **Settings -> Pages -> Build and deployment**.
3. Source: **Deploy from a branch** -> Branch `main` / `/ (root)` -> **Save**.
4. Because all paths are relative (`css/styles.css`, `js/config.js`, `js/main.js`), the site works cleanly on `https://<username>.github.io/<repo-name>/`.

---

## 7. Pre-Launch Client Asset Checklist

Collect and verify all 16 items before switching `isPlaceholder` to `false`:

- [ ] Original Golden Time Celebrations logo (PNG or SVG)
- [ ] Actual exterior photographs
- [ ] Actual Celebration Hall photographs (Daytime & Nighttime, matching angles)
- [ ] Real wedding & reception photographs
- [ ] Dining hall photographs
- [ ] Approved food menu & real food photographs
- [ ] Bridal, groom & guest room photographs
- [ ] Parking photographs
- [ ] Verified list of facilities & accessibility details (AC, lift/ramp, backup)
- [ ] Approved offers, inclusions, pricing (if public), and validity dates
- [ ] Genuine approved customer reviews & Google Reviews URL
- [ ] Presenter videos (EN/KN) & Virtual Tour footage hosted externally
- [ ] Official phone number & WhatsApp number
- [ ] Full street address & exact Google Maps embed/directions links
- [ ] Confirmed hall seating capacity & room count (only add once verified)
- [ ] Final custom domain name (update `robots.txt` and `sitemap.xml`)

---

## 8. Post-Launch QA Checklist

Test on **320px, 375px, 390px, 768px, 1024px, 1440px, and 1920px**:
- [ ] Every navigation link scrolls the newly opened view to the **exact top (`y = 0`)**.
- [ ] No horizontal scrollbar or clipped heading on any screen size.
- [ ] Announcement bar + sticky header do not overlap page headings or anchors.
- [ ] Hero quick-offer buttons scroll directly to packages `01`, `02`, and `03`.
- [ ] Offer detail accordions toggle smoothly and switch button text (`+` / `−`).
- [ ] Day/Night slider allows normal vertical page scrolling on mobile while dragging smoothly horizontally.
- [ ] Gallery filters, swipe gestures, and Escape/Arrow keys work inside Lightbox.
- [ ] Enquiry form blocks invalid mobile numbers and past dates, preselects the clicked package, and resets after submit.
- [ ] **Print / Save PDF** inside Dining produces a clean single/multi-page printable menu with no headers, nav bars, or dark backdrops.
- [ ] Zero errors in browser DevTools Console.
- [ ] Replace `https://example.com` inside `robots.txt` and `sitemap.xml` with your live domain.

---

## 9. External Libraries Used

| Library | Version | Purpose | Source |
| :--- | :--- | :--- | :--- |
| GSAP | `3.12.5` (pinned) | Smooth reveal & hero animations | `cdnjs.cloudflare.com` |
| ScrollTrigger | `3.12.5` (pinned) | Scroll-linked section entrances | `cdnjs.cloudflare.com` |
| Playfair Display | Google Fonts | Editorial display serif | `fonts.googleapis.com` |
| Plus Jakarta Sans | Google Fonts | Body & UI sans-serif | `fonts.googleapis.com` |

The website degrades gracefully if CDNs or JavaScript animations are unavailable or if a visitor enables **Prefers Reduced Motion**.
