/**
 * =====================================================================
 * GOLDEN TIME CELEBRATIONS — APPLICATION LOGIC
 * =====================================================================
 * Handles:
 *  - Dynamic header offset measurement (--header-h)
 *  - Multi-view routing with instant scroll-to-top restoration
 *  - GSAP + ScrollTrigger lifecycle (with safe reduced-motion fallback)
 *  - Hero slideshow with timer reset, hover/focus/tab pause
 *  - Special Offers rendering, accordions & enquiry preselection
 *  - Virtual Tour & EN/KN Package Walkthrough (real HTML5 video ready)
 *  - Day/Night comparison slider (mouse, smart touch, keyboard)
 *  - Dining menu tabs & printable sample menu
 *  - Gallery filters & Lightbox (swipe + keyboard)
 *  - Accessible modals, mobile drawer, focus trapping & placeholder guard
 *  - Strict Indian mobile number & date validation
 */

(function () {
  'use strict';

  const CONFIG = window.VENUE_CONFIG || {};
  let MANIFEST = window.MEDIA_MANIFEST || {};
  const VALID_VIEWS = ['home', 'offers', 'hall', 'dining', 'facilities', 'gallery', 'reviews', 'contact'];
  const DESKTOP_BP = 1180;

  let currentView = 'home';
  let currentHeroIndex = 0;
  let heroTimer = null;
  let heroPaused = false;
  let currentGalleryFilter = 'all';
  let currentPresenterLang = 'en';
  let currentTourIndex = 0;
  let currentDiningIndex = 0;
  let lightboxList = [];
  let lightboxIndex = 0;
  let activeTrapEl = null;
  let lastFocusedEl = null;
  let gsapCtx = null;
  let introTimer = null;
  let hashSyncLock = false;

  /* Manual scroll restoration prevents browsers jumping halfway down on route changes */
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  /* -------------------------------------------------------------------
     UTILITIES & ESCAPING
     ------------------------------------------------------------------- */
  function escHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* -------------------------------------------------------------------
     CENTRALIZED MEDIA ENGINE (MANIFEST, FALLBACKS & SINGLE VIDEO GUARD)
     ------------------------------------------------------------------- */
  function resolveMediaUrl(url) {
    if (!url) return '';
    const str = String(url).trim();
    if (/^(?:https?:|data:|blob:)/i.test(str)) return str;
    const cdn = CONFIG.media && CONFIG.media.cdnBaseUrl ? CONFIG.media.cdnBaseUrl.trim().replace(/\/$/, '') : '';
    const clean = str.replace(/^\//, '');
    if (cdn) return `${cdn}/${encodeURI(clean)}`;
    return encodeURI(clean);
  }

  function getFallbackUrl(key = 'default') {
    const fbs = MANIFEST.fallbacks || {};
    const slug = key === 'hallDay' ? 'hall-day' : key === 'hallNight' ? 'hall-night' : key === 'videoPoster' ? 'video-poster' : key;
    const entry = fbs[slug] || fbs[key] || fbs.default;
    if (entry && (entry.src || entry.fallbackSrc)) {
      return resolveMediaUrl(entry.src || entry.fallbackSrc);
    }
    return `assets/media/fallback/${slug || 'default'}.svg`;
  }

  function formatDuration(sec) {
    const total = Math.max(0, Math.round(Number(sec || 0)));
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function getPrimaryImageSrc(item, fallbackKey = 'default') {
    if (item && item.relPath && !item.isFallback && item.type !== 'video') {
      return `assets/media/${String(item.relPath).replace(/\\/g, '/')}`;
    }
    return item?.src || item?.img || item?.fallbackSrc || getFallbackUrl(fallbackKey);
  }

  function buildMediaPictureHtml(item, { alt = '', className = '', extraAttrs = '', fallbackKey = 'default', sizes = '(max-width: 768px) 100vw, 50vw', eager = false } = {}) {
    const resolvedAlt = alt || item?.alt || item?.title || 'Golden Time Celebrations';
    const primary = resolveMediaUrl(getPrimaryImageSrc(item, fallbackKey));
    const fallback = resolveMediaUrl(item?.fallbackSrc || primary);
    const loadingAttr = eager ? 'fetchpriority="high"' : 'loading="lazy"';
    const clsAttr = className ? `class="${escHtml(className)}"` : '';
    const fbAttr = `data-fallback-key="${escHtml(fallbackKey)}"`;

    if (item && item.format !== 'svg' && Array.isArray(item.srcset) && item.srcset.length > 0) {
      const webpSet = item.srcset.map(s => `${resolveMediaUrl(s.src)} ${s.width}w`).join(', ');
      const avifSource = item.avifSrc
        ? `<source type="image/avif" srcset="${escHtml(resolveMediaUrl(item.avifSrc))}" />`
        : '';
      return `<picture>${avifSource}<source type="image/webp" srcset="${escHtml(webpSet)}" sizes="${escHtml(sizes)}" /><img ${clsAttr} src="${escHtml(fallback)}" alt="${escHtml(resolvedAlt)}" ${loadingAttr} ${fbAttr} ${extraAttrs} /></picture>`;
    }

    return `<img ${clsAttr} src="${escHtml(primary)}" alt="${escHtml(resolvedAlt)}" ${loadingAttr} ${fbAttr} ${extraAttrs} />`;
  }

  function getMediaSlotItem(slotPath) {
    const clean = String(slotPath || '');
    if (clean.startsWith('facilities.') && !clean.startsWith('facilities.slots.')) {
      const slotKey = clean.slice('facilities.'.length);
      if (MANIFEST.facilities && MANIFEST.facilities.slots && MANIFEST.facilities.slots[slotKey]) {
        return MANIFEST.facilities.slots[slotKey];
      }
    }
    const parts = clean.split('.');
    let cur = MANIFEST;
    for (const p of parts) {
      if (!cur || typeof cur !== 'object') return null;
      cur = cur[p];
    }
    if (Array.isArray(cur)) return cur[0] || null;
    return cur || null;
  }

  function hydrateMediaSlots() {
    // Branding: Favicon & optional Logo
    const favLink = document.getElementById('site-favicon');
    const favItem = MANIFEST.branding && MANIFEST.branding.favicon;
    if (favLink && favItem && (favItem.src || favItem.relPath)) {
      const favSrc = resolveMediaUrl(getPrimaryImageSrc(favItem, 'default'));
      favLink.href = favSrc;
      favLink.type = favSrc.endsWith('.svg') || favItem.format === 'svg'
        ? 'image/svg+xml'
        : favSrc.endsWith('.webp')
          ? 'image/webp'
          : 'image/png';
    }

    const monogramEl = document.getElementById('brand-monogram');
    const logoItem = MANIFEST.branding && MANIFEST.branding.logo;
    if (monogramEl) {
      if (logoItem && (logoItem.src || logoItem.relPath)) {
        monogramEl.classList.add('has-logo');
        monogramEl.innerHTML = `<img class="brand-logo-img" src="${escHtml(resolveMediaUrl(getPrimaryImageSrc(logoItem, 'default')))}" alt="Golden Time Celebrations Logo" data-fallback-key="default" />`;
      } else {
        monogramEl.classList.remove('has-logo');
        monogramEl.textContent = 'GTC';
      }
    }

    // SEO social preview images
    const ogUrl = MANIFEST.seo && MANIFEST.seo.ogImage ? resolveMediaUrl(MANIFEST.seo.ogImage) : getFallbackUrl('seo');
    const ogMeta = document.querySelector('meta[property="og:image"]');
    const twMeta = document.querySelector('meta[name="twitter:image"]');
    if (ogMeta && ogUrl) ogMeta.setAttribute('content', ogUrl);
    if (twMeta && ogUrl) twMeta.setAttribute('content', ogUrl);

    // Hydrate declarative [data-media-slot] images
    document.querySelectorAll('img[data-media-slot]').forEach(imgEl => {
      const slot = imgEl.dataset.mediaSlot;
      const fallbackMap = {
        'bento.hall': 'hallDay',
        'bento.dining': 'dining',
        'bento.facilities': 'facilities',
        'bento.gallery': 'gallery',
        'bento.contact': 'hallNight',
        'hall.before': 'hallDay',
        'hall.after': 'hallNight',
        'hall.lagna': 'offer',
        'hall.reception': 'hallNight',
        'dining.primary': 'dining',
        'facilities.bridalSuite': 'facilities',
        'facilities.guestRooms': 'facilities',
        'facilities.parking': 'default',
        'facilities.accessibility': 'hallDay',
        'facilities.powerBackup': 'hallNight'
      };
      const fbKey = fallbackMap[slot] || 'default';
      imgEl.dataset.fallbackKey = fbKey;
      imgEl.dataset.fbApplied = '';

      let item = getMediaSlotItem(slot);
      if (slot === 'dining.primary') {
        const list = Array.isArray(MANIFEST.dining) ? MANIFEST.dining : [];
        item = list[currentDiningIndex % Math.max(1, list.length)] || item;
      }

      if (item && (item.src || item.relPath || item.poster || item.fallbackSrc)) {
        const nextSrc = resolveMediaUrl(item.type === 'video' ? (item.poster || getFallbackUrl('videoPoster')) : getPrimaryImageSrc(item, fbKey));
        imgEl.src = nextSrc;
        if (item.alt && !imgEl.dataset.keepStaticAlt) imgEl.alt = item.alt;
      } else {
        imgEl.src = getFallbackUrl(fbKey);
      }
    });

    renderDiningMultiNav();
    syncCompareWidth();
  }

  function renderDiningMultiNav() {
    const stage = document.getElementById('dining-media-stage');
    if (!stage) return;
    const existingNav = stage.querySelector('.dining-multi-nav');
    if (existingNav) existingNav.remove();

    const list = Array.isArray(MANIFEST.dining) ? MANIFEST.dining.filter(d => !d.isFallback) : [];
    const primaryImg = stage.querySelector('img[data-media-slot="dining.primary"]');
    const activeItem = list[currentDiningIndex] || null;

    if (activeItem && activeItem.type === 'video') {
      if (primaryImg) primaryImg.hidden = true;
      let vid = stage.querySelector('video.dining-video');
      if (!vid) {
        vid = document.createElement('video');
        vid.className = 'dining-video';
        vid.controls = true;
        vid.playsInline = true;
        vid.preload = 'metadata';
        stage.prepend(vid);
      }
      vid.poster = resolveMediaUrl(activeItem.poster || getFallbackUrl('videoPoster'));
      vid.src = resolveMediaUrl(activeItem.videoSrc || activeItem.src);
    } else {
      const oldVid = stage.querySelector('video.dining-video');
      if (oldVid) { oldVid.pause(); oldVid.remove(); }
      if (primaryImg) primaryImg.hidden = false;
    }

    if (list.length <= 1) return;

    const nav = document.createElement('div');
    nav.className = 'dining-multi-nav';
    nav.innerHTML = `
      <span class="micro-label">${escHtml(activeItem?.title || 'Dining Hall')} (${currentDiningIndex + 1}/${list.length})</span>
      <div class="dining-multi-dots">
        ${list.map((_, i) => `<button type="button" class="dining-dot-btn ${i === currentDiningIndex ? 'is-active' : ''}" data-dining-idx="${i}" aria-label="Dining photo ${i + 1}"></button>`).join('')}
      </div>
    `;
    stage.appendChild(nav);
  }

  function pauseAllVideos(exceptVideo = null) {
    document.querySelectorAll('video').forEach(v => {
      if (v !== exceptVideo && !v.paused) {
        try { v.pause(); } catch {}
      }
    });
  }

  // Global error handler for broken <img> or <video> elements (capture phase)
  document.addEventListener('error', (e) => {
    const target = e.target;
    if (!target || target.nodeType !== 1) return;
    if (target.tagName === 'IMG') {
      if (target.dataset.fbApplied === '1') return;
      target.dataset.fbApplied = '1';
      const fbKey = target.dataset.fallbackKey || 'default';
      const fbUrl = getFallbackUrl(fbKey);
      console.warn(`[Media Fallback] Failed to load image "${target.getAttribute('src')}", switching to local fallback "${fbUrl}".`);
      target.src = fbUrl;
    } else if (target.tagName === 'VIDEO') {
      console.warn(`[Media Fallback] Failed to load video "${target.currentSrc || target.getAttribute('src')}".`);
      if (target.id === 'lightbox-video') {
        target.hidden = true;
        const lbImg = document.getElementById('lightbox-img');
        if (lbImg) {
          lbImg.src = target.poster || getFallbackUrl('videoPoster');
          lbImg.hidden = false;
        }
      }
    }
  }, true);

  // Prevent multiple videos from playing simultaneously across the site
  document.addEventListener('play', (e) => {
    if (e.target && e.target.tagName === 'VIDEO') {
      pauseAllVideos(e.target);
    }
  }, true);

  function getLocalTodayYYYYMMDD() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function normalizeIndianMobile(raw) {
    const stripped = raw.replace(/[\s\-()]/g, '');
    const match = /^(?:\+?91)?0?([6-9]\d{9})$/.exec(stripped);
    if (!match) return null;
    const digits = match[1];
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }

  function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('is-visible'), 3200);
  }

  function copyTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast('Message copied to clipboard.'))
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast('Message copied to clipboard.');
    } catch (e) {
      showToast('Please copy the message manually.');
    }
    document.body.removeChild(ta);
  }

  /* -------------------------------------------------------------------
     DYNAMIC HEADER HEIGHT OFFSET (--header-h)
     ------------------------------------------------------------------- */
  function updateHeaderOffset() {
    const chrome = document.getElementById('top-chrome');
    if (!chrome) return;
    const h = Math.ceil(chrome.getBoundingClientRect().height);
    if (h > 0) {
      document.documentElement.style.setProperty('--header-h', `${h}px`);
    }
  }

  /* -------------------------------------------------------------------
     INSTANT SCROLL-TO-TOP & SMOOTH SECTION SCROLL
     ------------------------------------------------------------------- */
  function forceScrollTop() {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    });
  }

  function scrollToId(id) {
    const el = document.getElementById(id);
    if (!el) return;
    updateHeaderOffset();
    const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 108;
    const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerH);
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  }

  /* -------------------------------------------------------------------
     WHATSAPP & CALL PLACEHOLDER GUARD
     ------------------------------------------------------------------- */
  function getContextWhatsAppMessage() {
    const map = {
      home: 'Hello Golden Time Celebrations, I would like to enquire about wedding dates and special offers.',
      offers: 'Hello Golden Time Celebrations, I would like to enquire about your Special Wedding & Muhurtham Packages.',
      hall: 'Hello Golden Time Celebrations, I would like to enquire about the Celebration Hall.',
      dining: 'Hello Golden Time Celebrations, I would like details about your Dining Hall and catering.',
      facilities: 'Hello Golden Time Celebrations, I have a question about rooms, parking, and venue facilities.',
      gallery: 'Hello Golden Time Celebrations, I would like to schedule a venue visit in Mysuru.',
      reviews: 'Hello Golden Time Celebrations, I would like to know more about booking.',
      contact: 'Hello Golden Time Celebrations, I would like to schedule a venue visit in Mysuru.'
    };
    return map[currentView] || map.home;
  }

  function handleWhatsAppAction(customMsg) {
    const msg = customMsg || getContextWhatsAppMessage();
    if (CONFIG.contact.isPlaceholder) {
      document.getElementById('preview-message-text').textContent = msg;
      openModal('contact-preview-modal');
      return;
    }
    const url = `https://wa.me/${encodeURIComponent(CONFIG.contact.whatsappNumber)}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function handleCallAction() {
    if (CONFIG.contact.isPlaceholder) {
      document.getElementById('preview-message-text').textContent =
        'Hello Golden Time Celebrations, I would like to speak with your booking desk regarding wedding dates and packages.';
      openModal('contact-preview-modal');
      return;
    }
    window.location.href = CONFIG.contact.phoneHref;
  }

  /* -------------------------------------------------------------------
     MULTI-VIEW ROUTER (INSTANT TOP SCROLL + HISTORY & HASH SYNC)
     ------------------------------------------------------------------- */
  const Router = {
    resolveInitialView() {
      const hash = (window.location.hash || '').replace(/^#\/?/, '').toLowerCase();
      if (VALID_VIEWS.includes(hash)) return hash;
      const seg = (window.location.pathname || '').split('/').filter(Boolean).pop() || '';
      const cleanSeg = seg.toLowerCase();
      if (VALID_VIEWS.includes(cleanSeg)) return cleanSeg;
      return 'home';
    },

    go(view, push = true) {
      if (!VALID_VIEWS.includes(view)) view = 'home';

      // Close drawer first so body scroll lock is cleared before jumping to top
      closeDrawer(false);
      currentView = view;

      document.querySelectorAll('.page-view').forEach(p => p.classList.remove('is-active'));
      const activeEl = document.getElementById('view-' + view);
      if (activeEl) activeEl.classList.add('is-active');

      document.querySelectorAll('.nav-link').forEach(btn => {
        btn.classList.toggle('is-active', btn.dataset.nav === view);
      });

      const subBar = document.getElementById('subview-bar');
      if (subBar) subBar.style.display = view === 'home' ? 'none' : 'block';

      const meta = (CONFIG.seo && CONFIG.seo[view]) || (CONFIG.seo && CONFIG.seo.home);
      if (meta) {
        document.title = meta.title;
        const descTag = document.querySelector('meta[name="description"]');
        if (descTag) descTag.setAttribute('content', meta.desc);
      }

      if (push) {
        hashSyncLock = true;
        try {
          history.pushState({ view }, '', '#' + view);
        } catch (e) {
          window.location.hash = view;
        }
        setTimeout(() => { hashSyncLock = false; }, 0);
      }

      forceScrollTop();

      if (view !== 'home') {
        document.querySelectorAll('.hero-slide video').forEach(v => { try { v.pause(); } catch {} });
      } else {
        setHeroSlide(currentHeroIndex);
      }

      if (view === 'hall') {
        requestAnimationFrame(syncCompareWidth);
      }
      Motion.refreshForView(activeEl);
    }
  };

  window.addEventListener('popstate', e => {
    const target = (e.state && e.state.view) ? e.state.view : Router.resolveInitialView();
    if (target !== currentView) Router.go(target, false);
  });

  window.addEventListener('hashchange', () => {
    if (hashSyncLock) return;
    const target = Router.resolveInitialView();
    if (target !== currentView) Router.go(target, false);
  });

  function goToOffers() {
    closeDrawer(false);
    if (currentView === 'home') {
      scrollToId('offers-showpiece');
    } else {
      Router.go('offers');
    }
  }

  /* -------------------------------------------------------------------
     GSAP + SCROLLTRIGGER LIFECYCLE
     ------------------------------------------------------------------- */
  const Motion = {
    refreshForView(viewEl) {
      if (typeof gsap === 'undefined') return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (typeof ScrollTrigger !== 'undefined') gsap.registerPlugin(ScrollTrigger);

      if (gsapCtx) {
        gsapCtx.revert();
        gsapCtx = null;
      }
      if (!viewEl) return;

      gsapCtx = gsap.context(() => {
        if (currentView === 'home') {
          gsap.from('.hero-anim', {
            y: 20,
            opacity: 0,
            duration: 0.72,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity'
          });
        }
        gsap.utils.toArray('.reveal', viewEl).forEach(el => {
          gsap.from(el, {
            y: 22,
            opacity: 0,
            duration: 0.7,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: typeof ScrollTrigger !== 'undefined'
              ? { trigger: el, start: 'top 92%', once: true }
              : undefined
          });
        });
      }, viewEl);

      if (typeof ScrollTrigger !== 'undefined') {
        setTimeout(() => ScrollTrigger.refresh(), 80);
      }
    }
  };

  /* -------------------------------------------------------------------
     HERO SLIDESHOW (MIXED IMAGES & VIDEOS + TIMER + PAUSE)
     ------------------------------------------------------------------- */
  function getHeroSlides() {
    if (Array.isArray(MANIFEST.heroSlides) && MANIFEST.heroSlides.length > 0) {
      return MANIFEST.heroSlides;
    }
    if (Array.isArray(CONFIG.heroSlides) && CONFIG.heroSlides.length > 0) {
      return CONFIG.heroSlides;
    }
    return [{
      type: 'image',
      src: getFallbackUrl('hero'),
      label: 'Grand Celebration Hall',
      alt: 'Golden Time Celebrations'
    }];
  }

  function renderHeroSlides() {
    const stage = document.getElementById('hero-photo-stage');
    const slides = getHeroSlides();
    if (!stage || !slides.length) return;
    const isSingle = slides.length === 1;

    stage.innerHTML = slides.map((slide, idx) => {
      if (slide.type === 'video') {
        const posterUrl = resolveMediaUrl(slide.poster || getFallbackUrl('videoPoster'));
        const videoUrl = resolveMediaUrl(slide.videoSrc || slide.src);
        const webmHtml = slide.webmSrc
          ? `<source src="${escHtml(resolveMediaUrl(slide.webmSrc))}" type="video/webm" />`
          : '';
        return `
          <div class="hero-slide ${idx === 0 ? 'is-active' : ''}" data-slide-type="video">
            <video muted playsinline webkit-playsinline preload="metadata" poster="${escHtml(posterUrl)}" ${isSingle ? 'loop' : ''} data-hero-video="${idx}">
              <source src="${escHtml(videoUrl)}" type="video/mp4" />
              ${webmHtml}
            </video>
            <button type="button" class="hero-video-play-btn" data-hero-play="${idx}" hidden>Play Film &#9654;</button>
          </div>
        `;
      }
      return `
        <div class="hero-slide ${idx === 0 ? 'is-active' : ''}" data-slide-type="image">
          ${buildMediaPictureHtml(slide, {
            alt: slide.alt || slide.title || 'Golden Time Celebrations',
            fallbackKey: 'hero',
            sizes: '(max-width: 1024px) 100vw, 56vw',
            eager: idx === 0
          })}
        </div>
      `;
    }).join('');

    stage.querySelectorAll('video[data-hero-video]').forEach(vid => {
      vid.addEventListener('ended', () => {
        if (slides.length > 1 && currentView === 'home' && !heroPaused && !document.hidden) {
          setHeroSlide(currentHeroIndex + 1);
        }
      });
    });
  }

  function setHeroSlide(i) {
    const slidesData = getHeroSlides();
    const slides = document.querySelectorAll('.hero-slide');
    if (!slides.length) return;
    currentHeroIndex = (i + slides.length) % slides.length;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    slides.forEach((s, idx) => {
      const active = idx === currentHeroIndex;
      s.classList.toggle('is-active', active);
      const vid = s.querySelector('video');
      const playBtn = s.querySelector('[data-hero-play]');
      if (vid) {
        if (!active) {
          try { vid.pause(); } catch {}
          if (playBtn) playBtn.hidden = true;
        } else if (currentView === 'home' && !document.hidden) {
          if (reduced) {
            if (playBtn) playBtn.hidden = false;
          } else {
            if (playBtn) playBtn.hidden = true;
            try { vid.currentTime = 0; } catch {}
            vid.play().catch(() => {
              if (playBtn) playBtn.hidden = false;
            });
          }
        }
      }
    });

    const counter = document.getElementById('hero-counter');
    const label = document.getElementById('hero-slide-label');
    const bar = document.getElementById('hero-progress-bar');

    if (counter) counter.textContent = `${String(currentHeroIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    if (label && slidesData[currentHeroIndex]) {
      label.textContent = slidesData[currentHeroIndex].label || slidesData[currentHeroIndex].title || 'Golden Time Celebrations';
    }
    if (bar) bar.style.width = `${((currentHeroIndex + 1) / slides.length) * 100}%`;

    resetHeroTimer();
  }

  function resetHeroTimer() {
    clearInterval(heroTimer);
    if (heroPaused || document.hidden) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const slidesData = getHeroSlides();
    const activeData = slidesData[currentHeroIndex];
    // Video slides advance when the video finishes playing
    if (activeData && activeData.type === 'video' && slidesData.length > 1) return;
    if (slidesData.length <= 1) return;

    heroTimer = setInterval(() => {
      if (currentView === 'home' && !heroPaused && !document.hidden) {
        setHeroSlide(currentHeroIndex + 1);
      }
    }, 6500);
  }

  function initHeroSlideshow() {
    renderHeroSlides();
    setHeroSlide(0);

    const wrap = document.getElementById('hero-slideshow');
    if (wrap && !wrap.dataset.bound) {
      wrap.dataset.bound = '1';
      wrap.addEventListener('mouseenter', () => { heroPaused = true; clearInterval(heroTimer); });
      wrap.addEventListener('mouseleave', () => { heroPaused = false; resetHeroTimer(); });
      wrap.addEventListener('focusin', () => { heroPaused = true; clearInterval(heroTimer); });
      wrap.addEventListener('focusout', () => { heroPaused = false; resetHeroTimer(); });
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          clearInterval(heroTimer);
          document.querySelectorAll('.hero-slide video').forEach(v => { try { v.pause(); } catch {} });
        } else {
          setHeroSlide(currentHeroIndex);
        }
      });
    }
  }

  /* -------------------------------------------------------------------
     RENDER SPECIAL OFFERS (WITH EXPLICIT IDs + CENTRALIZED MEDIA)
     ------------------------------------------------------------------- */
  function renderOfferMediaHtml(offer) {
    const slotItem = (MANIFEST.offers && MANIFEST.offers[offer.id]) || null;
    if (slotItem && slotItem.type === 'video') {
      return `
        <video muted autoplay loop playsinline preload="metadata" poster="${escHtml(resolveMediaUrl(slotItem.poster || getFallbackUrl('videoPoster')))}">
          <source src="${escHtml(resolveMediaUrl(slotItem.videoSrc || slotItem.src))}" type="video/mp4" />
        </video>
      `;
    }
    const item = slotItem || (offer.img ? { src: offer.img, fallbackSrc: offer.img, alt: offer.imgAlt } : null);
    return buildMediaPictureHtml(item, {
      alt: offer.imgAlt || offer.title,
      fallbackKey: 'offer',
      sizes: '(max-width: 960px) 100vw, 50vw'
    });
  }

  function renderOffers(mountId, idPrefix) {
    const mount = document.getElementById(mountId);
    if (!mount || !Array.isArray(CONFIG.offers) || CONFIG.offers.length < 3) return;
    const [o1, o2, o3] = CONFIG.offers;

    const buildInclusions = list => list.map(i => `<li>${escHtml(i)}</li>`).join('');

    mount.innerHTML = `
      <article class="offer-01 reveal" id="${escHtml(idPrefix)}-01">
        <div class="offer-01-media">
          ${renderOfferMediaHtml(o1)}
        </div>
        <div class="offer-01-body">
          <div class="offer-num-row">
            <span class="offer-num">${escHtml(o1.num)}</span>
            <span class="micro-label micro-label-light">${escHtml(o1.kicker)}</span>
          </div>
          <h3 class="offer-title">${escHtml(o1.title)}</h3>
          <p class="offer-price-note">${escHtml(o1.priceNote)}</p>
          <ul class="offer-list">${buildInclusions(o1.inclusions)}</ul>
          <div class="offer-actions">
            <button type="button" class="btn btn-gold" data-enquiry="${escHtml(o1.title)}">${escHtml(o1.ctaLabel)}</button>
            <button type="button" class="btn btn-wa" data-wa="${escHtml(`Hello Golden Time Celebrations, I am interested in Package ${o1.num}: ${o1.title}. Please share available dates and pricing.`)}">WhatsApp</button>
            <button type="button" class="btn-text btn-text-light" data-accordion-target="${escHtml(mountId)}-d1" data-label-closed="Package Details +" data-label-open="Hide Details &minus;" aria-controls="${escHtml(mountId)}-d1" aria-expanded="false">Package Details +</button>
          </div>
          <div class="accordion-body" id="${escHtml(mountId)}-d1">
            <div class="accordion-inner"><div class="offer-details-panel">${escHtml(o1.details)}</div></div>
          </div>
        </div>
      </article>

      <div class="offers-duo">
        <article class="offer-card offer-card-white reveal" id="${escHtml(idPrefix)}-02">
          <div class="offer-card-media">
            ${renderOfferMediaHtml(o2)}
          </div>
          <div class="offer-card-body">
            <div class="offer-num-row">
              <span class="offer-num">${escHtml(o2.num)}</span>
              <span class="micro-label">${escHtml(o2.kicker)}</span>
            </div>
            <h3 class="offer-title">${escHtml(o2.title)}</h3>
            <p class="offer-price-note">${escHtml(o2.priceNote)}</p>
            <ul class="offer-list">${buildInclusions(o2.inclusions)}</ul>
            <div class="offer-actions">
              <button type="button" class="btn btn-espresso" data-enquiry="${escHtml(o2.title)}">${escHtml(o2.ctaLabel)}</button>
              <button type="button" class="btn btn-wa" data-wa="${escHtml(`Hello Golden Time Celebrations, I am interested in Package ${o2.num}: ${o2.title}. Please share available dates and pricing.`)}">WhatsApp</button>
              <button type="button" class="btn-text" data-accordion-target="${escHtml(mountId)}-d2" data-label-closed="Details +" data-label-open="Hide Details &minus;" aria-controls="${escHtml(mountId)}-d2" aria-expanded="false">Details +</button>
            </div>
            <div class="accordion-body" id="${escHtml(mountId)}-d2">
              <div class="accordion-inner"><div class="offer-details-panel">${escHtml(o2.details)}</div></div>
            </div>
          </div>
        </article>

        <article class="offer-card offer-card-beige reveal" id="${escHtml(idPrefix)}-03">
          <div class="offer-card-media">
            ${renderOfferMediaHtml(o3)}
          </div>
          <div class="offer-card-body">
            <div class="offer-num-row">
              <span class="offer-num">${escHtml(o3.num)}</span>
              <span class="micro-label micro-label-dark">${escHtml(o3.kicker)}</span>
            </div>
            <h3 class="offer-title">${escHtml(o3.title)}</h3>
            <p class="offer-price-note">${escHtml(o3.priceNote)}</p>
            <ul class="offer-list">${buildInclusions(o3.inclusions)}</ul>
            <div class="offer-actions">
              <button type="button" class="btn btn-espresso" data-enquiry="${escHtml(o3.title)}">${escHtml(o3.ctaLabel)}</button>
              <button type="button" class="btn btn-wa" data-wa="${escHtml(`Hello Golden Time Celebrations, I am interested in Package ${o3.num}: ${o3.title}. Please share available dates and pricing.`)}">WhatsApp</button>
              <button type="button" class="btn-text" data-accordion-target="${escHtml(mountId)}-d3" data-label-closed="Details +" data-label-open="Hide Details &minus;" aria-controls="${escHtml(mountId)}-d3" aria-expanded="false">Details +</button>
            </div>
            <div class="accordion-body" id="${escHtml(mountId)}-d3">
              <div class="accordion-inner"><div class="offer-details-panel">${escHtml(o3.details)}</div></div>
            </div>
          </div>
        </article>
      </div>
    `;
  }

  function toggleOfferAccordion(btn) {
    const id = btn.dataset.accordionTarget;
    const panel = document.getElementById(id);
    if (!panel) return;
    const isOpen = panel.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(isOpen));
    btn.innerHTML = isOpen ? btn.dataset.labelOpen : btn.dataset.labelClosed;
    if (typeof ScrollTrigger !== 'undefined') {
      setTimeout(() => ScrollTrigger.refresh(), 400);
    }
  }

  /* -------------------------------------------------------------------
     VIRTUAL TOUR (CHAPTER STATUS BAR SYNC + REAL HTML5 VIDEO READY)
     ------------------------------------------------------------------- */
  function getTourChapters() {
    if (MANIFEST.virtualTour && Array.isArray(MANIFEST.virtualTour.chapters) && MANIFEST.virtualTour.chapters.length > 0) {
      return MANIFEST.virtualTour.chapters;
    }
    return Array.isArray(CONFIG.tourChapters) ? CONFIG.tourChapters : [];
  }

  function renderTourChapters() {
    const list = document.getElementById('tour-chapters');
    const chapters = getTourChapters();
    if (!list || !chapters.length) return;
    list.innerHTML = chapters.map((ch, idx) => `
      <button type="button" class="chapter-row ${idx === currentTourIndex ? 'is-active' : ''}" data-tour-chapter="${idx}">
        <span>${escHtml(ch.title)}</span>
        <span class="chapter-time">${escHtml(ch.label)}</span>
      </button>
    `).join('');
  }

  function renderTourStage(idx) {
    currentTourIndex = idx;
    const mount = document.getElementById('tour-video-mount');
    const chapters = getTourChapters();
    const ch = chapters[idx];
    if (!mount || !ch) return;

    const videoUrl = (CONFIG.media && CONFIG.media.virtualTourVideo) || (MANIFEST.virtualTour && MANIFEST.virtualTour.video) || '';
    const captionsUrl = (CONFIG.media && CONFIG.media.virtualTourCaptions) || (MANIFEST.virtualTour && MANIFEST.virtualTour.captions) || '';
    const posterUrl = resolveMediaUrl((MANIFEST.virtualTour && MANIFEST.virtualTour.poster) || ch.img || getFallbackUrl('videoPoster'));

    if (videoUrl) {
      const resolvedVideo = resolveMediaUrl(videoUrl);
      let vid = mount.querySelector('video');
      if (!vid || vid.dataset.src !== resolvedVideo) {
        const trackHtml = captionsUrl
          ? `<track kind="captions" src="${escHtml(resolveMediaUrl(captionsUrl))}" srclang="en" label="English" default />`
          : '';
        mount.innerHTML = `
          <div class="media-frame">
            <video controls preload="metadata" playsinline poster="${escHtml(posterUrl)}" data-src="${escHtml(resolvedVideo)}">
              <source src="${escHtml(resolvedVideo)}" type="video/mp4" />
              ${trackHtml}
            </video>
          </div>
          <div class="media-status-bar">
            <strong id="tour-status-title"></strong>
            <span class="micro-label">Virtual Tour</span>
          </div>
        `;
        vid = mount.querySelector('video');
      }
      const statusTitle = mount.querySelector('#tour-status-title');
      if (statusTitle) statusTitle.textContent = `Chapter ${ch.label} · ${ch.title}`;

      if (vid && idx > 0) {
        const seekAndPlay = () => {
          vid.currentTime = ch.time;
          vid.play().catch(() => {});
        };
        if (vid.readyState >= 1) seekAndPlay();
        else vid.addEventListener('loadedmetadata', seekAndPlay, { once: true });
      }
    } else {
      const imgUrl = resolveMediaUrl(getPrimaryImageSrc(ch, 'hallDay'));
      mount.innerHTML = `
        <div class="media-frame">
          <img src="${escHtml(imgUrl)}" alt="${escHtml(ch.alt || ch.title)}" loading="lazy" data-fallback-key="hallDay" />
        </div>
        <div class="media-status-bar">
          <strong>Chapter ${escHtml(ch.label)} &middot; ${escHtml(ch.title)}</strong>
          <span class="micro-label">Tour Film Coming Soon</span>
        </div>
      `;
    }
  }

  function selectTourChapter(idx) {
    document.querySelectorAll('#tour-chapters .chapter-row').forEach((r, i) => {
      r.classList.toggle('is-active', i === idx);
    });
    renderTourStage(idx);
  }

  /* -------------------------------------------------------------------
     PACKAGE WALKTHROUGH (EN / KN + OPTIONAL WEBVTT CAPTIONS)
     ------------------------------------------------------------------- */
  function setPresenterLang(lang) {
    currentPresenterLang = lang;
    const transcriptBox = document.getElementById('presenter-transcript-box');
    const enBtn = document.getElementById('lang-en-btn');
    const knBtn = document.getElementById('lang-kn-btn');
    const mount = document.getElementById('presenter-video-mount');
    const grid = document.getElementById('presenter-studio-grid');

    if (transcriptBox && CONFIG.presenterTranscripts) {
      transcriptBox.textContent = CONFIG.presenterTranscripts[lang] || CONFIG.presenterTranscripts.en;
    }
    if (enBtn) {
      enBtn.classList.toggle('is-active', lang === 'en');
      enBtn.setAttribute('aria-selected', String(lang === 'en'));
    }
    if (knBtn) {
      knBtn.classList.toggle('is-active', lang === 'kn');
      knBtn.setAttribute('aria-selected', String(lang === 'kn'));
    }
    if (!mount) return;

    const pData = (MANIFEST.presenter && MANIFEST.presenter[lang]) || {};
    const cfgVideo = lang === 'kn' ? CONFIG.media.presenterVideoKn : CONFIG.media.presenterVideoEn;
    const cfgCap = lang === 'kn' ? CONFIG.media.presenterCaptionsKn : CONFIG.media.presenterCaptionsEn;
    const src = cfgVideo || pData.video || '';
    const cap = cfgCap || pData.captions || '';
    const heading = lang === 'kn' ? 'ಕನ್ನಡ ವೀಡಿಯೊ ಮಾರ್ಗದರ್ಶಿ' : 'English Package Guide';

    if (src) {
      mount.hidden = false;
      if (grid) grid.classList.remove('studio-grid-single');
      const posterAttr = pData.poster ? `poster="${escHtml(resolveMediaUrl(pData.poster))}"` : '';
      const trackHtml = cap
        ? `<track kind="captions" src="${escHtml(resolveMediaUrl(cap))}" srclang="${lang === 'kn' ? 'kn' : 'en'}" label="${lang === 'kn' ? 'Kannada' : 'English'}" default />`
        : '';
      mount.innerHTML = `
        <div class="media-frame">
          <video controls preload="metadata" playsinline ${posterAttr}>
            <source src="${escHtml(resolveMediaUrl(src))}" type="video/mp4" />
            ${trackHtml}
          </video>
        </div>
        <div class="media-status-bar">
          <strong>${escHtml(heading)}</strong>
          <span class="micro-label">Video Active</span>
        </div>
      `;
    } else if (pData.image && pData.image.src) {
      mount.hidden = false;
      if (grid) grid.classList.remove('studio-grid-single');
      mount.innerHTML = `
        <div class="media-frame">
          ${buildMediaPictureHtml(pData.image, { alt: heading, fallbackKey: 'offer' })}
        </div>
        <div class="media-status-bar">
          <strong>${escHtml(heading)}</strong>
          <span class="micro-label">Overview Preview</span>
        </div>
      `;
    } else {
      // Hide optional video box gracefully when neither video nor image exists for this language
      mount.innerHTML = '';
      mount.hidden = true;
      if (grid) grid.classList.add('studio-grid-single');
    }
  }

  /* -------------------------------------------------------------------
     REVIEWS, FAQs, DINING MENU & PRINTABLE MENU
     ------------------------------------------------------------------- */
  function renderReviews() {
    const mount = document.getElementById('reviews-mount');
    if (!mount) return;

    if (Array.isArray(CONFIG.reviews) && CONFIG.reviews.length > 0) {
      mount.innerHTML = `<div class="two-col-editorial">${CONFIG.reviews.map(r => `
        <article class="review-card">
          <p class="font-serif review-quote">&ldquo;${escHtml(r.quote)}&rdquo;</p>
          <p class="micro-label">${escHtml(r.name)} &middot; ${escHtml(r.event)}</p>
        </article>
      `).join('')}</div>`;
      return;
    }

    const googleBtn = CONFIG.contact.googleReviewsUrl
      ? `<a href="${escHtml(CONFIG.contact.googleReviewsUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-dark">View Google Reviews &nearr;</a>`
      : '';

    mount.innerHTML = `
      <div class="reviews-empty">
        <span class="micro-label">Verified Hospitality</span>
        <h2 class="font-serif reviews-empty-title">Experience Golden Time Celebrations in Person</h2>
        <p class="lead-text reviews-empty-desc">Verified family wedding stories and Google Reviews will appear here as they are published.</p>
        <div class="action-row reviews-empty-actions">
          <button type="button" class="btn btn-espresso" data-enquiry="Venue Visit &amp; Walkthrough">Schedule a Venue Visit</button>
          ${googleBtn}
        </div>
      </div>
    `;
  }

  function renderFAQs() {
    const mount = document.getElementById('home-faq-mount');
    if (!mount || !Array.isArray(CONFIG.faqs)) return;
    mount.innerHTML = CONFIG.faqs.map((f, i) => `
      <div class="faq-item" id="faq-${i}">
        <button type="button" class="faq-trigger" data-faq-toggle="${i}" aria-expanded="false" aria-controls="faq-body-${i}">
          <span class="faq-num">0${i + 1}</span>
          <span class="faq-q">${escHtml(f.q)}</span>
          <span class="faq-plus" aria-hidden="true">+</span>
        </button>
        <div class="accordion-body" id="faq-body-${i}">
          <div class="accordion-inner"><div class="faq-answer">${escHtml(f.a)}</div></div>
        </div>
      </div>
    `).join('');
  }

  function toggleFaq(i) {
    const item = document.getElementById('faq-' + i);
    const body = document.getElementById('faq-body-' + i);
    if (!item || !body) return;
    const isOpen = item.classList.toggle('is-open');
    body.classList.toggle('is-open', isOpen);
    item.querySelector('.faq-trigger').setAttribute('aria-expanded', String(isOpen));
    if (typeof ScrollTrigger !== 'undefined') {
      setTimeout(() => ScrollTrigger.refresh(), 400);
    }
  }

  function switchMenuCategory(key) {
    document.querySelectorAll('#menu-tabs .pill-btn').forEach(btn => {
      const active = btn.dataset.menuCat === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    const list = document.getElementById('menu-preview-list');
    const items = (CONFIG.menuItems && CONFIG.menuItems[key]) || [];
    if (list) {
      list.innerHTML = items.map(i => `<p class="menu-preview-item">${escHtml(i)}</p>`).join('');
    }
  }

  function renderPrintableMenu() {
    const body = document.getElementById('printable-menu-body');
    if (!body || !Array.isArray(CONFIG.printableMenu)) return;
    body.innerHTML = CONFIG.printableMenu.map(section => `
      <div>
        <h3 class="font-serif print-menu-section-title">${escHtml(section.heading)}</h3>
        <p class="print-menu-items">${escHtml(section.description)}</p>
      </div>
    `).join('');
  }

  /* -------------------------------------------------------------------
     MIXED PHOTO & VIDEO GALLERY + LIGHTBOX (SWIPE + KEYBOARD)
     ------------------------------------------------------------------- */
  function getAllGalleryItems() {
    const manifestGallery = Array.isArray(MANIFEST.gallery) ? MANIFEST.gallery : [];
    const configGallery = Array.isArray(CONFIG.gallery) ? CONFIG.gallery : [];
    return manifestGallery.length > 0 ? manifestGallery : configGallery;
  }

  function filterGallery(filter) {
    currentGalleryFilter = filter;
    document.querySelectorAll('#gallery-filters .filter-btn').forEach(btn => {
      const active = btn.dataset.galleryFilter === filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    renderGallery();
  }

  function renderGallery() {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;

    const allItems = getAllGalleryItems();
    const otherBtn = document.getElementById('gallery-filter-other');
    if (otherBtn) {
      otherBtn.hidden = !allItems.some(g => g.cat === 'other');
    }

    if (currentGalleryFilter === 'all') {
      lightboxList = allItems;
    } else if (currentGalleryFilter === 'videos') {
      lightboxList = allItems.filter(g => g.cat === 'videos' || g.type === 'video');
    } else {
      lightboxList = allItems.filter(g => g.cat === currentGalleryFilter);
    }

    if (!lightboxList.length) {
      grid.innerHTML = `
        <div class="gallery-empty">
          <span class="micro-label">Visual Archive</span>
          <h2 class="font-serif reviews-empty-title">No Media in This Category Yet</h2>
          <p class="lead-text reviews-empty-desc">Photos and videos added to the corresponding gallery folder will appear here automatically.</p>
          <button type="button" class="btn btn-espresso" data-enquiry="Venue Visit &amp; Walkthrough">Schedule a Venue Visit</button>
        </div>
      `;
      return;
    }

    grid.innerHTML = lightboxList.map((item, idx) => {
      const isVideo = item.type === 'video';
      const thumbItem = isVideo
        ? { src: item.poster || getFallbackUrl('videoPoster'), fallbackSrc: item.posterFallback || getFallbackUrl('videoPoster'), alt: item.alt || item.title }
        : item;
      const playBadge = isVideo
        ? `<span class="gallery-play-badge" aria-hidden="true">&#9654;</span>${item.duration ? `<span class="gallery-duration-badge">${escHtml(formatDuration(item.duration))}</span>` : ''}`
        : '';
      const isPortrait = item.height && item.width && item.height > item.width;
      return `
        <article class="gallery-item ${item.wide && currentGalleryFilter === 'all' ? 'is-wide' : ''} ${isPortrait ? 'is-portrait' : ''}" data-lightbox-index="${idx}" role="button" tabindex="0">
          <div class="gallery-img-wrap">
            ${buildMediaPictureHtml(thumbItem, {
              alt: item.alt || item.title,
              fallbackKey: isVideo ? 'videoPoster' : 'gallery',
              sizes: '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'
            })}
            ${playBadge}
          </div>
          <div class="gallery-caption">
            <span class="font-serif gallery-caption-title">${escHtml(item.title)}</span>
            <span class="micro-label gallery-caption-tag">${escHtml(item.label || item.cat)}</span>
          </div>
        </article>
      `;
    }).join('');
  }

  function openLightbox(idx) {
    lightboxIndex = idx;
    updateLightbox();
    openModal('lightbox-modal');
  }

  function resetLightboxVideo() {
    const vid = document.getElementById('lightbox-video');
    if (!vid) return;
    try { vid.pause(); } catch {}
    vid.hidden = true;
    vid.removeAttribute('src');
    vid.innerHTML = '';
    vid.load();
  }

  function updateLightbox() {
    const item = lightboxList[lightboxIndex];
    if (!item) return;
    const imgEl = document.getElementById('lightbox-img');
    const vidEl = document.getElementById('lightbox-video');

    resetLightboxVideo();

    if (item.type === 'video' && vidEl) {
      if (imgEl) imgEl.hidden = true;
      vidEl.poster = resolveMediaUrl(item.poster || getFallbackUrl('videoPoster'));
      vidEl.src = resolveMediaUrl(item.videoSrc || item.src);
      vidEl.hidden = false;
    } else if (imgEl) {
      imgEl.dataset.fbApplied = '';
      imgEl.dataset.fallbackKey = 'gallery';
      imgEl.src = resolveMediaUrl(getPrimaryImageSrc(item, 'gallery'));
      imgEl.alt = item.alt || item.title || 'Golden Time Celebrations';
      imgEl.hidden = false;
    }

    document.getElementById('lightbox-cat').textContent = item.label || item.cat || '';
    document.getElementById('lightbox-title').textContent = item.title || '';
  }

  function stepLightbox(dir) {
    if (!lightboxList.length) return;
    lightboxIndex = (lightboxIndex + dir + lightboxList.length) % lightboxList.length;
    updateLightbox();
  }

  function initLightboxSwipe() {
    const area = document.getElementById('lightbox-swipe-area');
    if (!area) return;
    let startX = 0;
    area.addEventListener('touchstart', e => {
      startX = e.touches[0].clientX;
    }, { passive: true });
    area.addEventListener('touchend', e => {
      const diff = e.changedTouches[0].clientX - startX;
      if (Math.abs(diff) > 45) stepLightbox(diff > 0 ? -1 : 1);
    }, { passive: true });
  }

  /* -------------------------------------------------------------------
     DAY / NIGHT COMPARISON SLIDER (SMART TOUCH LOCK + ARIA)
     ------------------------------------------------------------------- */
  function syncCompareWidth() {
    const stage = document.getElementById('compare-stage');
    const dayImg = document.getElementById('compare-day-img');
    if (stage && dayImg && stage.offsetWidth > 0) {
      dayImg.style.width = `${stage.offsetWidth}px`;
    }
  }

  function updateComparePills(pct) {
    const pills = document.querySelectorAll('#compare-mode-pills .pill-btn');
    let target = 50;
    if (pct >= 70) target = 85;
    else if (pct <= 30) target = 15;
    pills.forEach(p => {
      p.classList.toggle('is-active', Number(p.dataset.compare) === target);
    });
  }

  function setComparePercent(val) {
    const clamped = Math.max(5, Math.min(95, val));
    const rounded = Math.round(clamped);
    const ov = document.getElementById('compare-overlay');
    const handle = document.getElementById('compare-handle');
    const stage = document.getElementById('compare-stage');

    if (ov) ov.style.width = `${clamped}%`;
    if (handle) handle.style.left = `${clamped}%`;
    if (stage) {
      stage.setAttribute('aria-valuenow', String(rounded));
      stage.setAttribute('aria-valuetext', `${rounded}% Day View, ${100 - rounded}% Night View`);
    }
    updateComparePills(rounded);
  }

  function initCompareSlider() {
    const stage = document.getElementById('compare-stage');
    const dayImg = document.getElementById('compare-day-img');
    if (!stage) return;

    let mouseDragging = false;
    let touchActive = false;
    let touchLockedAxis = null; // 'x' | 'y' | null
    let startX = 0;
    let startY = 0;

    const moveToClientX = x => {
      const r = stage.getBoundingClientRect();
      if (r.width > 0) setComparePercent(((x - r.left) / r.width) * 100);
    };

    stage.addEventListener('mousedown', e => {
      mouseDragging = true;
      moveToClientX(e.clientX);
    });
    window.addEventListener('mouseup', () => { mouseDragging = false; });
    window.addEventListener('mousemove', e => {
      if (mouseDragging) moveToClientX(e.clientX);
    });

    stage.addEventListener('touchstart', e => {
      touchActive = true;
      touchLockedAxis = null;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });

    stage.addEventListener('touchmove', e => {
      if (!touchActive) return;
      const dx = Math.abs(e.touches[0].clientX - startX);
      const dy = Math.abs(e.touches[0].clientY - startY);
      if (!touchLockedAxis && (dx > 6 || dy > 6)) {
        touchLockedAxis = dx >= dy ? 'x' : 'y';
      }
      if (touchLockedAxis === 'x') {
        e.preventDefault();
        moveToClientX(e.touches[0].clientX);
      }
    }, { passive: false });

    window.addEventListener('touchend', () => {
      touchActive = false;
      touchLockedAxis = null;
    });

    stage.addEventListener('keydown', e => {
      const cur = Number(stage.getAttribute('aria-valuenow') || 50);
      if (e.key === 'ArrowLeft') { e.preventDefault(); setComparePercent(cur - 5); }
      if (e.key === 'ArrowRight') { e.preventDefault(); setComparePercent(cur + 5); }
    });

    if (dayImg) {
      dayImg.addEventListener('load', syncCompareWidth);
    }
    window.addEventListener('resize', syncCompareWidth);
    syncCompareWidth();
  }

  /* -------------------------------------------------------------------
     ACCESSIBLE MODALS, DRAWER, BODY SCROLL LOCK & FOCUS TRAPPING
     ------------------------------------------------------------------- */
  function getFocusable(el) {
    return Array.from(el.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(node => node.offsetParent !== null);
  }

  function syncBodyLock() {
    const anyModal = Boolean(document.querySelector('.modal-backdrop.is-open'));
    const drawerOpen = Boolean(document.getElementById('mobile-drawer')?.classList.contains('is-open'));
    const locked = anyModal || drawerOpen;
    document.body.classList.toggle('is-locked', locked);
    document.getElementById('mobile-sticky-bar')?.classList.toggle('is-hidden', locked);
  }

  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    lastFocusedEl = document.activeElement;
    modal.classList.add('is-open');
    activeTrapEl = modal;
    syncBodyLock();
    const f = getFocusable(modal);
    if (f.length) f[0].focus();
  }

  function closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal || !modal.classList.contains('is-open')) return;
    if (id === 'lightbox-modal') {
      resetLightboxVideo();
    }
    modal.classList.remove('is-open');
    activeTrapEl = null;
    syncBodyLock();
    if (lastFocusedEl && lastFocusedEl.isConnected && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  function openDrawer() {
    lastFocusedEl = document.activeElement;
    const d = document.getElementById('mobile-drawer');
    if (!d) return;
    d.classList.add('is-open');
    d.setAttribute('aria-hidden', 'false');
    document.getElementById('drawer-backdrop')?.classList.add('is-open');
    document.getElementById('menu-toggle-btn')?.setAttribute('aria-expanded', 'true');
    activeTrapEl = d;
    syncBodyLock();
    const f = getFocusable(d);
    if (f.length) f[0].focus();
  }

  function closeDrawer(restoreFocus = true) {
    const d = document.getElementById('mobile-drawer');
    if (!d || !d.classList.contains('is-open')) return;
    d.classList.remove('is-open');
    d.setAttribute('aria-hidden', 'true');
    document.getElementById('drawer-backdrop')?.classList.remove('is-open');
    document.getElementById('menu-toggle-btn')?.setAttribute('aria-expanded', 'false');
    activeTrapEl = null;
    syncBodyLock();
    if (restoreFocus && lastFocusedEl && lastFocusedEl.isConnected && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  /* -------------------------------------------------------------------
     ENQUIRY MODAL & VALIDATION
     ------------------------------------------------------------------- */
  function openEnquiryModal(pkgName) {
    const select = document.getElementById('enq-package');
    const dateInput = document.getElementById('enq-date');
    if (dateInput) dateInput.min = getLocalTodayYYYYMMDD();

    if (select) {
      if (!pkgName) {
        select.value = 'General Venue Enquiry';
      } else {
        const exists = Array.from(select.options).some(o => o.value === pkgName);
        if (!exists) {
          const opt = document.createElement('option');
          opt.value = pkgName;
          opt.textContent = pkgName;
          select.appendChild(opt);
        }
        select.value = pkgName;
      }
    }
    document.querySelectorAll('.field-error').forEach(el => el.classList.remove('is-visible'));
    openModal('enquiry-modal');
  }

  function handleEnquirySubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const name = document.getElementById('enq-name').value.trim();
    const phoneRaw = document.getElementById('enq-phone').value.trim();
    const phoneNorm = normalizeIndianMobile(phoneRaw);
    const type = document.getElementById('enq-type').value;
    const date = document.getElementById('enq-date').value;
    const guests = document.getElementById('enq-guests').value;
    const pkg = document.getElementById('enq-package').value;
    const notes = document.getElementById('enq-notes').value.trim() || 'None';
    const today = getLocalTodayYYYYMMDD();

    let valid = true;
    const setErr = (id, show) => {
      document.getElementById(id)?.classList.toggle('is-visible', show);
      if (show) valid = false;
    };

    setErr('err-name', name.length < 2);
    setErr('err-phone', !phoneNorm);
    setErr('err-date', !date || date < today);
    setErr('err-guests', !guests || Number(guests) < 1);
    if (!valid) return;

    const msg = [
      'Hello Golden Time Celebrations,',
      'I am interested in your wedding venue.',
      `Name: ${name}`,
      `Mobile: ${phoneNorm}`,
      `Event Type: ${type}`,
      `Preferred Date: ${date}`,
      `Guest Count: ${guests}`,
      `Interested Package: ${pkg}`,
      `Additional Requirements: ${notes}`,
      'Please share available dates and package pricing.',
      'Thank you.'
    ].join('\n');

    form.reset();
    closeModal('enquiry-modal');
    handleWhatsAppAction(msg);
  }

  /* -------------------------------------------------------------------
     BRAND VIDEO INTRO (Desktop Window & Mobile Phone)
     ------------------------------------------------------------------- */
  const INTRO_STORAGE_KEY = 'gtc_video_intro_v1';

  function getIntroVideoSrc() {
    const isPhoneView = window.matchMedia && window.matchMedia('(max-width: 767px), (orientation: portrait)').matches;
    const intro = MANIFEST.intro || {};
    const fallbackWin = 'assets/media/intro/Golden_logo_reveal_animation_window.mp4';
    const fallbackPhone = 'assets/media/intro/Golden_logo_reveal_animation_phone.mp4';
    const raw = isPhoneView
      ? (intro.phone?.src || intro.phone?.videoSrc || fallbackPhone)
      : (intro.window?.src || intro.window?.videoSrc || fallbackWin);
    return resolveMediaUrl(raw);
  }

  function startIntroPlayback() {
    const el = document.getElementById('brand-intro');
    const vid = document.getElementById('intro-video');
    if (!el) return;

    el.classList.remove('is-leaving');
    el.classList.add('is-visible');
    clearTimeout(introTimer);

    if (!vid) {
      introTimer = setTimeout(dismissIntro, 5200);
      return;
    }

    const src = getIntroVideoSrc();
    if (vid.dataset.src !== src) {
      vid.dataset.src = src;
      vid.src = src;
    }
    vid.muted = true;
    vid.playsInline = true;
    try { vid.currentTime = 0; } catch {}

    vid.onended = () => dismissIntro();
    vid.onerror = () => dismissIntro();
    vid.onplaying = () => {
      clearTimeout(introTimer);
      introTimer = setTimeout(dismissIntro, 6500);
    };

    // Safety fallback if autoplay stalls or fails to start
    introTimer = setTimeout(dismissIntro, 9000);

    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        clearTimeout(introTimer);
        introTimer = setTimeout(dismissIntro, 800);
      });
    }
  }

  function initIntro() {
    let seen = false;
    try { seen = sessionStorage.getItem(INTRO_STORAGE_KEY) === '1'; } catch (e) {}
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!seen && !reduced) {
      startIntroPlayback();
    }
  }

  function dismissIntro() {
    clearTimeout(introTimer);
    const el = document.getElementById('brand-intro');
    const vid = document.getElementById('intro-video');
    if (vid) {
      vid.onended = null;
      vid.onerror = null;
      vid.onplaying = null;
      try { vid.pause(); } catch {}
    }
    if (!el) return;
    el.classList.add('is-leaving');
    setTimeout(() => el.classList.remove('is-visible', 'is-leaving'), 550);
    try { sessionStorage.setItem(INTRO_STORAGE_KEY, '1'); } catch (e) {}
  }

  function replayIntro() {
    startIntroPlayback();
  }

  /* -------------------------------------------------------------------
     GLOBAL DELEGATED EVENT LISTENERS
     ------------------------------------------------------------------- */
  function bindEvents() {
    document.addEventListener('click', e => {
      // Backdrop click to close modal
      const backdropTarget = e.target.closest('[data-backdrop-close]');
      if (backdropTarget && e.target === backdropTarget) {
        closeModal(backdropTarget.dataset.backdropClose);
        return;
      }

      const routeEl = e.target.closest('[data-route]');
      if (routeEl) {
        const shouldClose = routeEl.hasAttribute('data-close-drawer');
        if (shouldClose) closeDrawer(false);
        Router.go(routeEl.dataset.route);
        return;
      }

      const scrollEl = e.target.closest('[data-scroll-to]');
      if (scrollEl) {
        scrollToId(scrollEl.dataset.scrollTo);
        return;
      }

      const enqEl = e.target.closest('[data-enquiry]');
      if (enqEl) {
        if (enqEl.hasAttribute('data-close-drawer')) closeDrawer(false);
        openEnquiryModal(enqEl.dataset.enquiry);
        return;
      }

      const waEl = e.target.closest('[data-wa]');
      if (waEl) {
        if (waEl.hasAttribute('data-close-drawer')) closeDrawer(false);
        handleWhatsAppAction(waEl.dataset.wa || undefined);
        return;
      }

      const modalOpen = e.target.closest('[data-open-modal]');
      if (modalOpen) {
        openModal(modalOpen.dataset.openModal);
        return;
      }

      const modalClose = e.target.closest('[data-close-modal]');
      if (modalClose) {
        closeModal(modalClose.dataset.closeModal);
        return;
      }

      const accBtn = e.target.closest('[data-accordion-target]');
      if (accBtn) {
        toggleOfferAccordion(accBtn);
        return;
      }

      const faqBtn = e.target.closest('[data-faq-toggle]');
      if (faqBtn) {
        toggleFaq(Number(faqBtn.dataset.faqToggle));
        return;
      }

      const heroPlayBtn = e.target.closest('[data-hero-play]');
      if (heroPlayBtn) {
        const slideEl = heroPlayBtn.closest('.hero-slide');
        const vid = slideEl && slideEl.querySelector('video');
        if (vid) {
          heroPlayBtn.hidden = true;
          vid.play().catch(() => { heroPlayBtn.hidden = false; });
        }
        return;
      }

      const diningDot = e.target.closest('[data-dining-idx]');
      if (diningDot) {
        currentDiningIndex = Number(diningDot.dataset.diningIdx);
        hydrateMediaSlots();
        return;
      }

      const heroBtn = e.target.closest('[data-hero-step]');
      if (heroBtn) {
        setHeroSlide(currentHeroIndex + Number(heroBtn.dataset.heroStep));
        resetHeroTimer();
        return;
      }

      const tourBtn = e.target.closest('[data-tour-chapter]');
      if (tourBtn) {
        selectTourChapter(Number(tourBtn.dataset.tourChapter));
        return;
      }

      const langBtn = e.target.closest('[data-lang]');
      if (langBtn) {
        setPresenterLang(langBtn.dataset.lang);
        return;
      }

      const compareBtn = e.target.closest('[data-compare]');
      if (compareBtn) {
        setComparePercent(Number(compareBtn.dataset.compare));
        return;
      }

      const menuBtn = e.target.closest('[data-menu-cat]');
      if (menuBtn) {
        switchMenuCategory(menuBtn.dataset.menuCat);
        return;
      }

      const galFilterBtn = e.target.closest('[data-gallery-filter]');
      if (galFilterBtn) {
        filterGallery(galFilterBtn.dataset.galleryFilter);
        return;
      }

      const galItem = e.target.closest('[data-lightbox-index]');
      if (galItem) {
        openLightbox(Number(galItem.dataset.lightboxIndex));
        return;
      }

      const lbStep = e.target.closest('[data-lightbox-step]');
      if (lbStep) {
        stepLightbox(Number(lbStep.dataset.lightboxStep));
        return;
      }

      const actionEl = e.target.closest('[data-action]');
      if (actionEl) {
        switch (actionEl.dataset.action) {
          case 'go-offers': goToOffers(); break;
          case 'open-drawer': openDrawer(); break;
          case 'close-drawer': closeDrawer(); break;
          case 'dismiss-intro': dismissIntro(); break;
          case 'replay-intro': replayIntro(); break;
          case 'call': handleCallAction(); break;
          case 'copy-preview':
            copyTextToClipboard(document.getElementById('preview-message-text').textContent);
            break;
          case 'print-menu': window.print(); break;
          default: break;
        }
      }
    });

    // Keyboard activation for clickable cards (space / enter)
    document.addEventListener('keydown', e => {
      const target = e.target;
      if ((e.key === 'Enter' || e.key === ' ') && target.getAttribute('role') === 'button' && target.tagName !== 'BUTTON') {
        e.preventDefault();
        target.click();
        return;
      }
      if (e.key === 'Escape') {
        document.querySelectorAll('.modal-backdrop.is-open').forEach(m => closeModal(m.id));
        closeDrawer();
      }
      if (e.key === 'Tab' && activeTrapEl) {
        const f = getFocusable(activeTrapEl);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
          e.preventDefault();
          f[0].focus();
        }
      }
      if (document.getElementById('lightbox-modal')?.classList.contains('is-open')) {
        if (e.key === 'ArrowLeft') stepLightbox(-1);
        if (e.key === 'ArrowRight') stepLightbox(1);
      }
    });

    const form = document.getElementById('enquiry-form');
    if (form) {
      form.addEventListener('submit', handleEnquirySubmit);
      // Clear error messages on live input
      form.addEventListener('input', ev => {
        const idMap = {
          'enq-name': 'err-name',
          'enq-phone': 'err-phone',
          'enq-date': 'err-date',
          'enq-guests': 'err-guests'
        };
        const errId = idMap[ev.target.id];
        if (errId) document.getElementById(errId)?.classList.remove('is-visible');
      });
    }

    // Auto-close mobile drawer if resized to desktop
    window.addEventListener('resize', () => {
      updateHeaderOffset();
      if (window.innerWidth >= DESKTOP_BP) closeDrawer(false);
    });
  }

  function refreshAllMedia() {
    hydrateMediaSlots();
    initHeroSlideshow();
    renderOffers('home-offers-mount', 'home-offer');
    renderOffers('page-offers-mount', 'page-offer');
    renderTourChapters();
    renderTourStage(currentTourIndex);
    setPresenterLang(currentPresenterLang);
    renderGallery();
    syncCompareWidth();
  }

  function initDevLiveSync() {
    if (!window.__GTC_DEV_SERVER__) return;
    if (typeof EventSource === 'undefined') return;
    try {
      const es = new EventSource('/__media_events');
      es.addEventListener('manifest-updated', async () => {
        try {
          const res = await fetch(`assets/media-manifest.json?t=${Date.now()}`, { cache: 'no-store' });
          if (res.ok) {
            MANIFEST = await res.json();
            window.MEDIA_MANIFEST = MANIFEST;
            refreshAllMedia();
            showToast('Media updated automatically.');
          }
        } catch (err) {
          console.warn('[media-sync] Could not reload manifest:', err);
        }
      });
    } catch {}
  }

  /* -------------------------------------------------------------------
     INITIALIZATION
     ------------------------------------------------------------------- */
  window.addEventListener('DOMContentLoaded', () => {
    const contact = CONFIG.contact || {};
    const setText = (id, text) => {
      const el = document.getElementById(id);
      if (el && text) el.textContent = text;
    };

    setText('contact-address', contact.address);
    setText('contact-hours', contact.hours);
    setText('footer-address', contact.address);
    setText('footer-phone', contact.phoneDisplay);

    if (contact.address) {
      document.querySelectorAll('[data-contact-address]').forEach(el => { el.textContent = contact.address; });
    }
    if (contact.hours) {
      document.querySelectorAll('[data-contact-hours]').forEach(el => { el.textContent = contact.hours; });
    }

    const dirLink = document.getElementById('contact-directions-link');
    if (dirLink && contact.directionsUrl) dirLink.href = contact.directionsUrl;
    if (contact.directionsUrl) {
      document.querySelectorAll('[data-contact-directions]').forEach(el => { el.href = contact.directionsUrl; });
    }

    const mapFrame = document.getElementById('contact-map-iframe');
    if (mapFrame && contact.mapEmbedUrl) mapFrame.src = contact.mapEmbedUrl;
    if (contact.mapEmbedUrl) {
      document.querySelectorAll('[data-contact-map]').forEach(el => { el.src = contact.mapEmbedUrl; });
    }

    const dateInput = document.getElementById('enq-date');
    if (dateInput) dateInput.min = getLocalTodayYYYYMMDD();

    // Dynamic header height measurement
    updateHeaderOffset();
    const chrome = document.getElementById('top-chrome');
    if (chrome && typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(updateHeaderOffset).observe(chrome);
    }

    refreshAllMedia();
    renderReviews();
    renderFAQs();
    renderPrintableMenu();
    switchMenuCategory('south');
    initCompareSlider();
    initLightboxSwipe();
    bindEvents();
    initIntro();
    initDevLiveSync();

    Router.go(Router.resolveInitialView(), false);
  });

  window.addEventListener('load', () => {
    updateHeaderOffset();
    syncCompareWidth();
    if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
  });
})();
