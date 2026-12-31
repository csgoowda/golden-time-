/**
 * =====================================================================
 * GOLDEN TIME CELEBRATIONS — CENTRALIZED SITE CONFIGURATION
 * =====================================================================
 * Edit this file ONLY to update contact numbers, WhatsApp, address,
 * Google Maps links, special offer copy, FAQs, menus, and optional
 * external CDN overrides.
 *
 * MEDIA MANAGEMENT:
 *  - Place images and videos inside `assets/media/<section>/`.
 *  - Media is auto-detected, optimized, and compiled into
 *    `assets/media-manifest.json` & `js/media-manifest.js`.
 *  - You do NOT need to edit this file to add, replace, rename, or
 *    delete photos and videos.
 *
 * IMPORTANT TRUST RULES:
 *  - Keep `contact.isPlaceholder: true` until real verified phone and
 *    WhatsApp numbers are entered.
 *  - Do NOT invent prices, discounts, fake availability counts, or
 *    unverified customer reviews.
 */

window.VENUE_CONFIG = {
  name: 'Golden Time Celebrations',

  /* -------------------------------------------------------------------
     1. CONTACT & LOCATION DETAILS
     ------------------------------------------------------------------- */
  contact: {
    // Set to false once verified phone & WhatsApp numbers are supplied
    isPlaceholder: true,

    // Displayed on buttons and footer
    phoneDisplay: 'Booking Desk — Mysuru',

    // Standard tel: URI (replace zeros with verified number)
    phoneHref: 'tel:+910000000000',

    // Country code + number with NO +, spaces, or dashes (e.g., 919876543210)
    whatsappNumber: '910000000000',

    // Full street address after client approval
    address: 'Mysuru, Karnataka',

    // Confirmed operating / visit hours
    hours: 'Venue Visits: By Prior Appointment',

    // Exact Google Maps embed URL (Share -> Embed a map -> src="...")
    mapEmbedUrl: 'https://www.google.com/maps?q=Mysuru,Karnataka,India&output=embed',

    // Direct Google Maps directions link
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Mysuru,Karnataka',

    // Add verified Google Business Profile review link when ready
    googleReviewsUrl: ''
  },

  /* -------------------------------------------------------------------
     2. OPTIONAL EXTERNAL CDN / VIDEO OVERRIDES
     ------------------------------------------------------------------- */
  media: {
    // Optional CDN base URL (e.g. 'https://media.goldentimecelebrations.com')
    // Leave empty to use local manifest paths automatically.
    cdnBaseUrl: '',

    // Optional direct HTTPS overrides for large externally-hosted videos
    // (Leave empty to automatically use files in assets/media/presenter/ and virtual-tour/)
    presenterVideoEn: '',
    presenterCaptionsEn: '',
    presenterVideoKn: '',
    presenterCaptionsKn: '',
    virtualTourVideo: '',
    virtualTourCaptions: ''
  },

  /* -------------------------------------------------------------------
     3. HERO SLIDESHOW DEFAULTS (Overridden automatically by assets/media/hero/)
     ------------------------------------------------------------------- */
  heroSlides: [],

  /* -------------------------------------------------------------------
     4. SPECIAL OFFERS & PACKAGES (Images auto-loaded from assets/media/offers/)
     ------------------------------------------------------------------- */
  offers: [
    {
      id: 'offer-01',
      num: '01',
      kicker: 'Featured Wedding Package',
      title: 'Royal Lagna & Reception Combo',
      priceNote: 'Pricing on Request',
      img: '',
      imgAlt: 'Royal Lagna and Reception Combo',
      inclusions: [
        'Main Celebration Hall for both Lagna and Reception celebrations',
        'Dining Hall access supporting traditional banana-leaf and buffet service',
        'Bridal & groom suite access and family guest facilities',
        'Dedicated parking and on-site venue coordination support'
      ],
      details: 'Structured for families hosting both the sacred morning Lagna and evening reception under one roof. Final slot timings, room allocations, and approved pricing are confirmed directly with venue management.',
      ctaLabel: 'Enquire About This Package'
    },
    {
      id: 'offer-02',
      num: '02',
      kicker: 'Evening Celebration',
      title: 'Grand Reception Evening Package',
      priceNote: 'Pricing on Request',
      img: '',
      imgAlt: 'Grand Reception Evening Package',
      inclusions: [
        'Evening Celebration Hall slot with warm chandelier ambiance',
        'Grand buffet dining hall and live food counter bay access',
        'Bridal changing room and organized guest parking'
      ],
      details: 'Designed for luminous evening receptions with graceful stage presence and effortless dining flow. Request evening availability and approved package pricing directly.',
      ctaLabel: 'Enquire About Reception Package'
    },
    {
      id: 'offer-03',
      num: '03',
      kicker: 'Heritage Muhurtham',
      title: 'Weekday Muhurtham Special',
      priceNote: 'Pricing on Request',
      img: '',
      imgAlt: 'Weekday Muhurtham Special',
      inclusions: [
        'Auspicious weekday Celebration Hall slot for Lagna or Engagement',
        'Traditional banana-leaf dining hall arrangement',
        'Dedicated bridal room and family welcome assistance'
      ],
      details: 'Created for traditional weekday Muhurthams and intimate family celebrations. Eligible dates, inclusions, and pricing are confirmed directly by management.',
      ctaLabel: 'Explore Muhurtham Offer'
    }
  ],

  /* -------------------------------------------------------------------
     5. PACKAGE WALKTHROUGH TRANSCRIPTS (EN & KN)
     ------------------------------------------------------------------- */
  presenterTranscripts: {
    en: 'Welcome to Golden Time Celebrations in Mysuru. Explore our Royal Lagna & Reception Combo, Grand Reception Evening Package, and Weekday Muhurtham Special — each designed with generous hall access, dining hospitality, and family comfort. Select any package to check your preferred date.',
    kn: 'ಮೈಸೂರಿನ ಗೋಲ್ಡನ್ ಟೈಮ್ ಸೆಲೆಬ್ರೇಷನ್ಸ್‌ಗೆ ಸ್ವಾಗತ. ನಮ್ಮ ರಾಯಲ್ ಲಗ್ನ & ರಿಸೆಪ್ಷನ್ ಕಾಂಬೊ, ಗ್ರ್ಯಾಂಡ್ ರಿಸೆಪ್ಷನ್ ಪ್ಯಾಕೇಜ್ ಮತ್ತು ವೀಕ್‌ಡೇ ಮುಹೂರ್ತ ಸ್ಪೆಷಲ್ ಪ್ಯಾಕೇಜ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ. ನಿಮ್ಮ ದಿನಾಂಕದ ಲಭ್ಯತೆಗಾಗಿ ನೇರವಾಗಿ ವಿಚಾರಿಸಿ.'
  },

  /* -------------------------------------------------------------------
     6. VIRTUAL TOUR CHAPTERS (Thumbnails auto-loaded from assets/media/virtual-tour/thumbnails/)
     ------------------------------------------------------------------- */
  tourChapters: [
    { title: 'Entrance & Welcome Porch', time: 0, label: '0:00', img: '' },
    { title: 'Celebration Hall', time: 30, label: '0:30', img: '' },
    { title: 'Dining Hall', time: 75, label: '1:15', img: '' },
    { title: 'Guest Rooms', time: 110, label: '1:50', img: '' },
    { title: 'Parking & Arrival', time: 135, label: '2:15', img: '' }
  ],

  /* -------------------------------------------------------------------
     7. SAMPLE DINING MENU CATEGORIES & PRINTABLE MENU
     ------------------------------------------------------------------- */
  menuItems: {
    south: [
      'Traditional Banana-Leaf Oota',
      'Mysore Bisibelebath & Ghee Pulao',
      'Kosambari, Palya, Sambar, Rasam & Traditional Sweets'
    ],
    north: [
      'Signature Paneer & Seasonal Curries',
      'Assorted Tandoori Breads & Dal Makhani',
      'Aromatic Veg Biryani & Raitha'
    ],
    live: [
      'Live Dosa & Regional Breakfast Bays',
      'Chaat Bazaar & Welcome Coolers'
    ],
    sweets: [
      'Traditional Karnataka Wedding Sweets',
      'Assorted Dessert & Ice Cream Station'
    ]
  },

  printableMenu: [
    {
      heading: 'Traditional South Indian Oota',
      description: 'Kosambari, Palya, Gojju, Mysore Bisibelebath, Ghee Pulao, Steamed Rice, Sambar, Rasam, Papad & Traditional Sweets.'
    },
    {
      heading: 'Grand Reception Buffet',
      description: 'Welcome Beverages, Assorted Starters, North Indian Curries, Tandoori Breads, Live Dosa & Chaat Counters, Dessert Bar.'
    }
  ],

  /* -------------------------------------------------------------------
     8. PHOTO & VIDEO GALLERY (Auto-loaded from assets/media/gallery/)
     ------------------------------------------------------------------- */
  gallery: [],

  /* -------------------------------------------------------------------
     9. CLIENT-APPROVED REVIEWS (Leave empty until verified)
     Format: { name: 'Family Name', event: 'Wedding', quote: '...' }
     ------------------------------------------------------------------- */
  reviews: [],

  /* -------------------------------------------------------------------
     10. FREQUENTLY ASKED QUESTIONS
     ------------------------------------------------------------------- */
  faqs: [
    {
      q: 'How can we request pricing for the wedding packages?',
      a: 'Select any package and submit your preferred date and guest count through our enquiry form or WhatsApp. Venue management will share approved package pricing directly.'
    },
    {
      q: 'Does submitting an enquiry confirm our booking?',
      a: 'No. Submitting the form checks date availability only. Bookings are confirmed directly with venue management after a visit and formal confirmation.'
    },
    {
      q: 'Can we visit Golden Time Celebrations before deciding?',
      a: 'Yes, we warmly welcome families to tour the Celebration Hall, Dining Hall, rooms, and parking. Use "Schedule Your Venue Visit" to arrange a convenient time.'
    },
    {
      q: 'Are traditional banana-leaf dining and buffet arrangements both supported?',
      a: 'Yes, our dining space is planned to accommodate both traditional South Indian banana-leaf service and grand evening reception buffets.'
    }
  ],

  /* -------------------------------------------------------------------
     11. DYNAMIC SEO METADATA (Per View)
     ------------------------------------------------------------------- */
  seo: {
    home: {
      title: 'Golden Time Celebrations | Luxury Wedding & Convention Hall, Mysuru',
      desc: 'Where Forever Begins. Explore exclusive wedding packages, sunlit spaces, and guided venue visits in Mysuru.'
    },
    offers: {
      title: 'Special Wedding & Muhurtham Offers | Golden Time Celebrations, Mysuru',
      desc: 'Discover signature wedding packages: Royal Lagna & Reception Combo, Grand Reception Evening, and Weekday Muhurtham Special.'
    },
    hall: {
      title: 'Celebration Hall | Golden Time Celebrations, Mysuru',
      desc: 'Explore the Celebration Hall with interactive Day vs. Night lighting comparison and Lagna & Reception layouts.'
    },
    dining: {
      title: 'Dining & Catering | Golden Time Celebrations, Mysuru',
      desc: 'Traditional banana-leaf dining and grand reception buffets with printable sample menu.'
    },
    facilities: {
      title: 'Rooms, Parking & Facilities | Golden Time Celebrations, Mysuru',
      desc: 'Bridal suites, guest rooms, parking, elderly accessibility, and power backup.'
    },
    gallery: {
      title: 'Photo & Video Gallery | Golden Time Celebrations, Mysuru',
      desc: 'Browse wedding, reception, mandapa, dining, and venue architecture photography.'
    },
    reviews: {
      title: 'Guest Experiences & Reviews | Golden Time Celebrations, Mysuru',
      desc: 'Verified family wedding stories and Google Reviews for Golden Time Celebrations.'
    },
    contact: {
      title: 'Location & Contact | Golden Time Celebrations, Mysuru',
      desc: 'Schedule a venue visit, get directions, or enquire about wedding dates in Mysuru.'
    }
  }
};
