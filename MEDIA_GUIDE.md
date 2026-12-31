# Golden Time Celebrations — Media Management Guide

Welcome! This website includes an **automatic media management system**. You can add, replace, rename, reorder, or delete photos and videos without editing any HTML, CSS, or JavaScript files.

---

## 1. Quick Start Commands

Open a terminal inside `golden-time-celebrations/` and run:

| Command | Purpose |
| :--- | :--- |
| `npm install` | Install media tools (only needed once) |
| `npm run dev` | Start the live website (`http://127.0.0.1:4173`) + automatic file watcher + Media Manager (`/media-manager/`) |
| `npm run media:manager` | Open the standalone Media Manager studio (`http://127.0.0.1:4174`) |
| `npm run media:sync` | Manually scan `assets/media/`, optimize new/changed files, and rebuild the manifest |
| `npm run build` | Optimize media, validate every link, and create a clean `dist/` folder for deployment |

---

## 2. Folder Map — Where to Put Each Photo & Video

All source photos and videos live inside `assets/media/`:

```text
assets/media/
├── branding/
│   ├── logo.*                # Optional venue logo (replaces "GTC" badge in header)
│   └── favicon.*             # Browser tab icon (default: favicon.svg)
├── hero/                     # Homepage Hero Slideshow (supports images AND videos!)
├── home-cards/               # Homepage Bento Cards (01 Hall, 02 Dining, 03 Rooms, 04 Gallery, 05 Contact)
├── offers/
│   ├── offer-01/             # 01 · Royal Lagna & Reception Combo
│   ├── offer-02/             # 02 · Grand Reception Evening Package
│   └── offer-03/             # 03 · Weekday Muhurtham Special
├── hall/
│   ├── main/                 # 01 Main Celebration Hall, 02 Mandapa card, 03 Reception card
│   ├── before/               # Celebration Hall "Day View" in comparison slider
│   └── after/                # Celebration Hall "Night View" in comparison slider
├── dining/                   # Dining Hall photos & videos (multiple files show dot navigation)
├── facilities/
│   ├── rooms/                # 01 Bridal & Groom Suites, 02 Guest Rooms
│   ├── parking/              # Dedicated Parking photo
│   └── other/                # 01 Accessibility & Elderly Care, 02 AC & Power Backup, 03 Contact card
├── gallery/
│   ├── weddings/             # Filter: Weddings
│   ├── receptions/           # Filter: Receptions
│   ├── mandapa/              # Filter: Mandapa & Stage
│   ├── hall/                 # Filter: Celebration Hall
│   ├── dining/               # Filter: Dining
│   ├── rooms/                # Filter: Rooms
│   ├── exterior/             # Filter: Exterior
│   ├── videos/               # Filter: Videos (videos in any gallery folder also appear here!)
│   └── other/                # Filter: Other (tab appears automatically when files exist)
├── presenter/
│   ├── en/                   # English walkthrough video (.mp4/.mov) + optional .vtt captions
│   └── kn/                   # Kannada walkthrough video (.mp4/.mov) + optional .vtt captions
├── virtual-tour/
│   ├── videos/               # Main Virtual Tour walkthrough video + optional .vtt captions
│   └── thumbnails/           # 5 chapter thumbnails (ordered 01 to 05)
├── seo/                      # Social media / WhatsApp link preview image (og-image.*)
└── fallback/                 # Local architectural placeholders used if a folder is empty
```

---

## 3. Common Tasks (Step-by-Step)

### How to Replace an Existing Image
- **Option A (Folders):** Delete or overwrite the image in its folder (for example, `assets/media/offers/offer-01/mandapa.jpg`) with your new photo (`new-mandapa.png` or `.webp`).
- **Option B (Media Manager):** Open the Media Manager, choose the section, and click **Replace** on the card.
- Tip: You can replace a `.jpg` with a `.png`, `.webp`, or `.heic` — the system detects the real file format automatically.

### How to Add New Hero Slideshow Items
1. Drop photos or short videos into `assets/media/hero/`.
2. Use number prefixes like `01-grand-hall.jpg`, `02-mandapa.mp4`, `03-evening-lights.webp` to control slide order.
3. During `npm run dev`, the homepage slideshow updates automatically.
4. Videos in the hero play muted inline and smoothly advance to the next slide when finished.

### How to Add Gallery Photos & Videos
1. Place photos or videos inside the matching `assets/media/gallery/<category>/` folder:
   - Example: `assets/media/gallery/weddings/01-muhurtham-ceremony.jpg`
   - Example: `assets/media/gallery/receptions/02-couple-entry.mov`
2. Any `.mov`, `.mp4`, `.mkv`, etc. placed in a gallery folder is automatically converted to browser-ready H.264 MP4, given a poster thumbnail, marked with a play icon, and playable inside the fullscreen lightbox.
3. Videos placed inside `weddings/`, `receptions/`, etc. appear under **both** their category tab and the **Videos** tab.

### How to Update English & Kannada Presenter Videos
1. Place your English video in `assets/media/presenter/en/` (and optional `.vtt` subtitles file in the same folder).
2. Place your Kannada video in `assets/media/presenter/kn/` (and optional `.vtt` subtitles).
3. If no video is present for a language, the page gracefully hides the empty video frame and keeps the readable transcript visible.

### How to Update the Virtual Tour
1. Place the walkthrough video in `assets/media/virtual-tour/videos/`.
2. Place up to 5 chapter thumbnails in `assets/media/virtual-tour/thumbnails/` named `01-entrance.jpg` through `05-parking.jpg`.
3. Chapter timestamps (`0:00`, `0:30`, `1:15`, `1:50`, `2:15`) can be adjusted in `js/config.js` under `tourChapters`.

### How to Use the Local Media Manager
1. Run `npm run media:manager` (or `npm run dev` and open `http://127.0.0.1:4173/media-manager/`).
2. Select a section on the left sidebar.
3. Drag and drop one or multiple files into the upload box.
4. Use card buttons to **Move Up / Down**, **Edit** (title, alt text, gallery wide tile, optional CDN URL), **Replace**, **Rename**, or **Delete** (with confirmation).
5. Note: The Media Manager runs **only on your local computer** (`127.0.0.1`). It is never exposed on the public website.

---

## 4. Supported Formats & Automatic Optimization

- **Images:** `JPG`, `JPEG`, `PNG`, `WebP`, `AVIF`, `GIF`, `SVG`, `BMP`, `TIFF`, `HEIC`, `HEIF`
  - Auto-corrects phone EXIF rotation, preserves transparency, generates responsive WebP (`640px`, `1280px`, `1920px`), AVIF, and universal JPG/PNG fallbacks.
- **Videos:** `MP4`, `MOV`, `WebM`, `MKV`, `AVI`, `M4V`, `MPEG`, `MPG`, `3GP`, `WMV`
  - Auto-converts to fast-start H.264/AAC MP4 (using NVIDIA NVENC GPU acceleration when available, with automatic CPU fallback) and generates a poster thumbnail automatically.
- **Originals are always preserved:** Optimized files are saved separately inside `assets/optimized/`.

### Recommended Resolutions & File Sizes (for fastest loading)
- **Hero & Hall Day/Night Comparison:** `1600–1920px` wide (landscape `16:9` or `4:3`).
- **Offers, Dining, Facilities, Gallery:** `1200–1600px` wide.
- **Videos:** `1080p` (`1920×1080`) or `720p`, ideally under `25 MB` if hosted directly in GitHub, or hosted on an external CDN for larger walkthrough films.

---

## 5. Previewing & Deploying Updates

> **Important:** Changes you make locally in `assets/media/` or the Media Manager update your local preview immediately, **but you must run `npm run build` and redeploy** for those updates to appear on your live public website.

### Using External CDN / Object Storage for Large Videos
If you have large presenter or virtual tour videos (>25 MB):
1. Upload the optimized `.mp4` (from `assets/optimized/...`) to Cloudflare R2, Bunny CDN, or S3.
2. Either:
   - Paste the HTTPS video URL into the item's **External CDN URL Override** in the Media Manager (or `js/config.js` -> `VENUE_CONFIG.media`), **or**
   - Set a global `cdnBaseUrl` in Media Manager -> **CDN Settings** (or `VENUE_CONFIG.media.cdnBaseUrl`).

### Deploying to Cloudflare Pages (Recommended)
1. Run `npm run build` (this validates every media asset and creates `dist/`).
2. Upload the `dist/` folder via **Cloudflare Pages -> Direct Upload** (or connect your Git repo with build command `npm run build` and output directory `dist`).

### Deploying to GitHub Pages
1. Run `npm run build`.
2. Commit and push the repository (including `assets/optimized/`, `assets/media-manifest.json`, and `js/media-manifest.js`; `node_modules/` and `dist/` are excluded via `.gitignore`).
3. Ensure GitHub Pages serves from `golden-time-celebrations/` (or deploy `dist/` via GitHub Actions).
