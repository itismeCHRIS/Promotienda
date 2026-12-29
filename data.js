/* =========================================================
   Promotienda — Shared Role-Based Data Store & Utilities
   Simulated client-side persistence via localStorage.
   NOTE: Demo prototype — real production auth & payments
   must run on a secure backend (e.g., PHP/MySQL or Node API).
   ========================================================= */

(function () {
  "use strict";

  const STORAGE_KEY = "promotienda_rbac_v2";
  const SESSION_KEY = "promotienda_session_v2";

  const ICONS = {
    store: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.5-5h15L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8"/><path d="M10 21v-5h4v5"/></svg>`,
    star: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.27 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"/></svg>`,
    heart: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    heartFill: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    bolt: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    layers: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    sparkles: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/></svg>`,
    repeat: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
    calendar: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    pin: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    search: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
    dashboard: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>`,
    megaphone: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-5v12L3 13v-2z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>`,
    tag: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`,
    wallet: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 12h.01"/><line x1="2" y1="10" x2="22" y2="10"/></svg>`,
    users: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    shield: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    settings: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    logout: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
    external: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`,
    menu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`
  };

  const CATEGORY_IMAGES = {
    "Food & Bakery": "./assets/shop-bakery.jpg",
    "Coffee & Tea": "./assets/shop-coffee.jpg",
    "Fashion & Crafts": "./assets/shop-crafts.jpg",
    "Home & Repairs": "./assets/shop-repairs.jpg",
    "Wellness & Beauty": "./assets/shop-wellness.jpg",
    "Books & Gifts": "./assets/shop-books.jpg"
  };

  // Light reversible obfuscation ONLY to avoid raw plain strings in localStorage inspection
  // (NOT production security — real deployments must hash passwords server-side with bcrypt/argon2.)
  function demoEncode(str) {
    return "pm1:" + btoa(unescape(encodeURIComponent(String(str || ""))));
  }

  const SEED = {
    categories: [
      { id: "all", label: "All Shops" },
      { id: "Food & Bakery", label: "Food & Bakery" },
      { id: "Coffee & Tea", label: "Coffee & Tea" },
      { id: "Fashion & Crafts", label: "Fashion & Crafts" },
      { id: "Home & Repairs", label: "Home & Repairs" },
      { id: "Wellness & Beauty", label: "Wellness & Beauty" },
      { id: "Books & Gifts", label: "Books & Gifts" }
    ],

    plans: [
      {
        id: "starter",
        name: "Starter Local",
        tagline: "Put your shop on the map with zero upfront cost.",
        monthlyPrice: 0,
        annualPrice: 0,
        commissionRate: 0.08,
        adBoostFee: 9,
        monthlyBoostCredits: 0,
        badge: "Free Forever",
        features: [
          "Public storefront profile & neighborhood map pin",
          "Showcase up to 15 products or services",
          "Search & category filter visibility",
          "Built-in Ad Studio templates",
          "Direct customer contact details"
        ]
      },
      {
        id: "growth",
        name: "Growth Shop",
        tagline: "Turn neighborhood browsers into loyal repeat buyers.",
        monthlyPrice: 19,
        annualPrice: 15,
        commissionRate: 0.05,
        adBoostFee: 5,
        monthlyBoostCredits: 2,
        badge: "Most Popular",
        recommended: true,
        features: [
          "Unlimited products, services & coupon codes",
          "All 6 Ad Studio advertising techniques",
          "2 included Local Spotlight boosts monthly",
          "Printable flyer & social caption generator",
          "Lower commission on every completed sale"
        ]
      },
      {
        id: "pro",
        name: "Neighborhood Pro",
        tagline: "Priority visibility for high-volume local shops.",
        monthlyPrice: 49,
        annualPrice: 39,
        commissionRate: 0.025,
        adBoostFee: 3,
        monthlyBoostCredits: 6,
        badge: "Lowest Commission",
        features: [
          "Priority search & map pin placement",
          "6 included Local Spotlight boosts monthly",
          "Lowest commission rate on orders",
          "Homepage hero spotlight rotation",
          "Dedicated campaign analytics & support"
        ]
      }
    ],

    adTechniques: [
      {
        id: "flash-sale",
        name: "Flash Sale Urgency",
        shortTag: "Urgency",
        icon: "bolt",
        description: "Drive fast foot traffic during slow hours with a time-limited discount badge and countdown headline.",
        bestFor: "Bakeries, cafés, perishable stock, slow weekday afternoons",
        defaultDiscount: 20,
        defaultDuration: "48 Hours",
        headlineTemplate: "{discount}% Off {product} — {duration} Only!",
        hookTemplate: "Fresh batch, limited time. Stop by {shop} before this offer expires and save {discount}% on {product}.",
        ctaTemplate: "Claim {code}",
        reachMultiplier: 1.35,
        conversionLift: 1.45
      },
      {
        id: "bundle-save",
        name: "Bundle & Save Combo",
        shortTag: "Higher Cart",
        icon: "layers",
        description: "Pair a bestseller with a lesser-known item to lift average order value without deep single-item cuts.",
        bestFor: "Gifts, ceramics, skincare sets, coffee & pastry pairings",
        defaultDiscount: 15,
        defaultDuration: "7 Days",
        headlineTemplate: "Bundle & Save {discount}% on {product}",
        hookTemplate: "Favorites work better together. Pair {product} with a companion pick at {shop} and save {discount}%.",
        ctaTemplate: "Unlock {code}",
        reachMultiplier: 1.15,
        conversionLift: 1.35
      },
      {
        id: "first-visit",
        name: "First-Visit Welcome",
        shortTag: "New Buyers",
        icon: "sparkles",
        description: "Convert hesitant neighbors who just discovered your shop into first-time paying customers.",
        bestFor: "New listings, salons, repair shops, specialty boutiques",
        defaultDiscount: 15,
        defaultDuration: "14 Days",
        headlineTemplate: "New to {shop}? Take {discount}% Off",
        hookTemplate: "We're your neighborhood hidden gem! Use code {code} on your first order of {product} for {discount}% off.",
        ctaTemplate: "Use {code}",
        reachMultiplier: 1.25,
        conversionLift: 1.5
      },
      {
        id: "local-spotlight",
        name: "Local Spotlight Story",
        shortTag: "Community",
        icon: "heart",
        description: "Lead with craft and neighborhood roots so shoppers feel proud choosing local over big chains.",
        bestFor: "Artisans, family-run shops, independent bookstores",
        defaultDiscount: 10,
        defaultDuration: "7 Days",
        headlineTemplate: "Meet the Maker: {product} at {shop}",
        hookTemplate: "Made right here in the neighborhood. Support small this week and enjoy {discount}% off {product} with {code}.",
        ctaTemplate: "Support with {code}",
        reachMultiplier: 1.5,
        conversionLift: 1.25
      },
      {
        id: "loyalty-punch",
        name: "Loyalty Repeat Reward",
        shortTag: "Retention",
        icon: "repeat",
        description: "Turn one-off walk-ins into weekly regulars using a repeat-visit reward coupon.",
        bestFor: "Coffee roasters, barbers, bakeries, meal prep",
        defaultDiscount: 25,
        defaultDuration: "30 Days",
        headlineTemplate: "Buy 4, Get {discount}% Off Your Next {product}",
        hookTemplate: "Neighborhood regulars get rewarded at {shop}. Enjoy {discount}% off {product} with {code}.",
        ctaTemplate: "Activate {code}",
        reachMultiplier: 1.1,
        conversionLift: 1.6
      },
      {
        id: "seasonal-event",
        name: "Weekend Market Special",
        shortTag: "Foot Traffic",
        icon: "calendar",
        description: "Tie your product to a weekend errand or payday treat to spark timely neighborhood buzz.",
        bestFor: "Pop-ups, florists, workshops, weekend brunch spots",
        defaultDiscount: 12,
        defaultDuration: "This Weekend",
        headlineTemplate: "Weekend Special: {discount}% Off {product}",
        hookTemplate: "Make your weekend errand worth it. Drop by {shop} for {product} and save {discount}% while supplies last.",
        ctaTemplate: "Show {code}",
        reachMultiplier: 1.4,
        conversionLift: 1.3
      }
    ],

    users: [
      {
        id: "usr-admin",
        name: "Platform Admin",
        email: "admin@promotienda.local",
        passwordHash: demoEncode("admin123"),
        role: "admin",
        shopId: null,
        status: "Active",
        createdAt: "2026-11-01"
      },
      {
        id: "usr-elena",
        name: "Elena Morales",
        email: "elena@hearthandcrumb.local",
        passwordHash: demoEncode("owner123"),
        role: "owner",
        shopId: "hearth-crumb",
        status: "Active",
        createdAt: "2026-11-12"
      },
      {
        id: "usr-david",
        name: "David Chen",
        email: "david@roastandlinden.local",
        passwordHash: demoEncode("owner123"),
        role: "owner",
        shopId: "roast-linden",
        status: "Active",
        createdAt: "2026-11-14"
      },
      {
        id: "usr-amara",
        name: "Amara Okafor",
        email: "amara@kilnandloom.local",
        passwordHash: demoEncode("owner123"),
        role: "owner",
        shopId: "kiln-loom",
        status: "Active",
        createdAt: "2026-11-18"
      },
      {
        id: "usr-tomasz",
        name: "Tomasz Nowak",
        email: "tomasz@spokeandawl.local",
        passwordHash: demoEncode("owner123"),
        role: "owner",
        shopId: "spoke-awl",
        status: "Active",
        createdAt: "2026-11-22"
      },
      {
        id: "usr-meiling",
        name: "Mei-Ling Park",
        email: "meiling@solisbotanical.local",
        passwordHash: demoEncode("owner123"),
        role: "owner",
        shopId: "solis-apothecary",
        status: "Active",
        createdAt: "2026-12-01"
      },
      {
        id: "usr-hannah",
        name: "Hannah Reyes",
        email: "hannah@chapternook.local",
        passwordHash: demoEncode("owner123"),
        role: "owner",
        shopId: "chapter-nook",
        status: "Active",
        createdAt: "2026-12-04"
      }
    ],

    shops: [
      {
        id: "hearth-crumb",
        ownerId: "usr-elena",
        name: "Hearth & Crumb Bakery",
        category: "Food & Bakery",
        neighborhood: "Maple Street District",
        address: "118 Maple St, Suite A",
        hours: "Daily · 6:30 AM – 4:00 PM",
        openNow: true,
        featured: true,
        verified: true,
        status: "approved",
        rating: 4.9,
        reviews: 128,
        planId: "growth",
        phone: "(555) 234-8891",
        email: "elena@hearthandcrumb.local",
        owner: "Elena Morales",
        tagline: "Small-batch sourdough, cardamom knots & flaky morning croissants.",
        story: "Started in a shared kitchen three years ago, Hearth & Crumb bakes naturally leavened loaves every dawn using stone-milled regional grain.",
        image: "./assets/shop-bakery.jpg",
        mapX: 24,
        mapY: 36,
        discountBadge: "20% OFF Morning Box",
        discountPercent: 20,
        monthlyViews: 2840,
        products: [
          { id: "hc-1", name: "Morning Pastry Box (6 pcs)", price: 24.00, discountPercent: 20, tag: "Bestseller", desc: "Assorted butter croissants, pain au chocolat & seasonal danishes." },
          { id: "hc-2", name: "Country Sourdough Boule", price: 9.50, discountPercent: 0, tag: "Baked Daily", desc: "36-hour cold-fermented crust with open, tender crumb." },
          { id: "hc-3", name: "Brown Butter Cardamom Knots (4)", price: 14.00, discountPercent: 10, tag: "Weekend Pick", desc: "Twisted brioche glazed with freshly cracked cardamom sugar." }
        ]
      },
      {
        id: "roast-linden",
        ownerId: "usr-david",
        name: "Roast & Linden Coffee",
        category: "Coffee & Tea",
        neighborhood: "Old Station Quarter",
        address: "42 Linden Ave",
        hours: "Mon–Sat · 7:00 AM – 6:00 PM",
        openNow: true,
        featured: true,
        verified: true,
        status: "approved",
        rating: 4.8,
        reviews: 94,
        planId: "pro",
        phone: "(555) 481-0293",
        email: "david@roastandlinden.local",
        owner: "David Chen",
        tagline: "Single-origin pour-overs, house oat lattes & micro-lot beans.",
        story: "We roast in 5-kilo batches every Tuesday and partner directly with smallholder farms. Our Promotienda bundles doubled afternoon bean sales.",
        image: "./assets/shop-coffee.jpg",
        mapX: 52,
        mapY: 28,
        discountBadge: "15% OFF Coffee + Bean Bundle",
        discountPercent: 15,
        monthlyViews: 3420,
        products: [
          { id: "rl-1", name: "Pour-Over + 250g Bean Bundle", price: 22.00, discountPercent: 15, tag: "Combo Deal", desc: "Any seasonal pour-over paired with a freshly roasted bag." },
          { id: "rl-2", name: "Honey Cinnamon Oat Latte", price: 6.25, discountPercent: 0, tag: "Signature", desc: "Double espresso, local raw honey & silky microfoam." },
          { id: "rl-3", name: "Cold Brew Tasting Flight", price: 11.50, discountPercent: 10, tag: "Popular", desc: "Three 4oz pours spanning citrus, chocolate & nutty roasts." }
        ]
      },
      {
        id: "kiln-loom",
        ownerId: "usr-amara",
        name: "Kiln & Loom Studio",
        category: "Fashion & Crafts",
        neighborhood: "Artisan Alley",
        address: "87 Cedar Lane",
        hours: "Tue–Sun · 10:00 AM – 7:00 PM",
        openNow: true,
        featured: true,
        verified: true,
        status: "approved",
        rating: 4.9,
        reviews: 76,
        planId: "growth",
        phone: "(555) 602-7745",
        email: "amara@kilnandloom.local",
        owner: "Amara Okafor",
        tagline: "Wheel-thrown stoneware, beeswax tapers & hand-loomed table linens.",
        story: "Every mug and vase leaves our backyard kiln with subtle glaze variations that make it one of a kind.",
        image: "./assets/shop-crafts.jpg",
        mapX: 74,
        mapY: 44,
        discountBadge: "15% OFF First Order",
        discountPercent: 15,
        monthlyViews: 1960,
        products: [
          { id: "kl-1", name: "Speckled Stoneware Mug Pair", price: 48.00, discountPercent: 15, tag: "Handmade", desc: "12oz ergonomic mugs glazed in warm oat & terracotta." },
          { id: "kl-2", name: "Beeswax Taper Candle Set (4)", price: 20.00, discountPercent: 0, tag: "Gift Ready", desc: "Clean-burning pure local beeswax with cotton wicks." },
          { id: "kl-3", name: "Hand-Loomed Linen Runner", price: 62.00, discountPercent: 10, tag: "Limited Run", desc: "Heavyweight flax runner woven on a wooden floor loom." }
        ]
      },
      {
        id: "spoke-awl",
        ownerId: "usr-tomasz",
        name: "Spoke & Awl Workshop",
        category: "Home & Repairs",
        neighborhood: "Westbridge Row",
        address: "209 Riverfront Rd",
        hours: "Mon–Sat · 9:00 AM – 5:30 PM",
        openNow: true,
        featured: false,
        verified: true,
        status: "approved",
        rating: 4.7,
        reviews: 63,
        planId: "starter",
        phone: "(555) 773-1120",
        email: "tomasz@spokeandawl.local",
        owner: "Tomasz Nowak",
        tagline: "Honest bicycle tune-ups, leather bag stitching & boot resoling.",
        story: "We believe well-made things deserve a second life. Reliable same-week repairs and sturdy leather goods built to last.",
        image: "./assets/shop-repairs.jpg",
        mapX: 31,
        mapY: 68,
        discountBadge: "12% OFF Safety Tune-Up",
        discountPercent: 12,
        monthlyViews: 1210,
        products: [
          { id: "sa-1", name: "Full Commuter Bike Tune-Up", price: 65.00, discountPercent: 12, tag: "Service", desc: "Brakes, shifting, truing, chain degrease & safety check." },
          { id: "sa-2", name: "Leather Strap & Stitch Repair", price: 28.00, discountPercent: 0, tag: "48h Turnaround", desc: "Hand-waxed saddle stitch restoration for bags & belts." },
          { id: "sa-3", name: "Vegetable-Tanned Card Wallet", price: 42.00, discountPercent: 10, tag: "Shop Made", desc: "Slim stitched wallet finished in natural beeswax balm." }
        ]
      },
      {
        id: "solis-apothecary",
        ownerId: "usr-meiling",
        name: "Solis Botanical Apothecary",
        category: "Wellness & Beauty",
        neighborhood: "Maple Street District",
        address: "152 Maple St",
        hours: "Wed–Sun · 10:00 AM – 6:30 PM",
        openNow: true,
        featured: false,
        verified: true,
        status: "approved",
        rating: 4.9,
        reviews: 82,
        planId: "growth",
        phone: "(555) 390-5541",
        email: "meiling@solisbotanical.local",
        owner: "Mei-Ling Park",
        tagline: "Cold-processed olive oil soaps, botanical serums & refillable bath care.",
        story: "Formulated for sensitive skin without synthetic fragrance. Glass bottle refills available right at our neighborhood counter.",
        image: "./assets/shop-wellness.jpg",
        mapX: 60,
        mapY: 71,
        discountBadge: "25% OFF Refill Ritual",
        discountPercent: 25,
        monthlyViews: 1640,
        products: [
          { id: "sb-1", name: "Calming Calendula Facial Oil", price: 38.00, discountPercent: 10, tag: "Clean Care", desc: "Cold-pressed jojoba, rosehip & locally grown calendula." },
          { id: "sb-2", name: "Eucalyptus Olive Bar Trio", price: 24.00, discountPercent: 25, tag: "Flash Deal", desc: "Three slow-cured gentle bars wrapped in recycled paper." },
          { id: "sb-3", name: "Zero-Waste Shower Refill Kit", price: 34.00, discountPercent: 0, tag: "Refillable", desc: "Amber glass pump + botanical wash refill pouch." }
        ]
      },
      {
        id: "chapter-nook",
        ownerId: "usr-hannah",
        name: "Chapter Nook Bookshop",
        category: "Books & Gifts",
        neighborhood: "Old Station Quarter",
        address: "19 Parkview Walk",
        hours: "Daily · 11:00 AM – 8:00 PM",
        openNow: false,
        featured: true,
        verified: true,
        status: "approved",
        rating: 5.0,
        reviews: 141,
        planId: "starter",
        phone: "(555) 912-3380",
        email: "hannah@chapternook.local",
        owner: "Hannah Reyes",
        tagline: "Curated indie fiction, staff-picked art books & handwritten gift notes.",
        story: "Thoughtful recommendations, quiet reading corners, and community book clubs right in the heart of Old Station.",
        image: "./assets/shop-books.jpg",
        mapX: 82,
        mapY: 22,
        discountBadge: "10% OFF Staff Picks",
        discountPercent: 10,
        monthlyViews: 2290,
        products: [
          { id: "cn-1", name: "Blind Date With a Book", price: 18.00, discountPercent: 0, tag: "Gift Favorite", desc: "Hand-wrapped paperback with genre clues & bookmark." },
          { id: "cn-2", name: "Curated Staff Pick Duo", price: 36.00, discountPercent: 10, tag: "Spotlight", desc: "Two neighborhood-favorite indie fiction releases." },
          { id: "cn-3", name: "Illustrated Local Field Guide", price: 26.00, discountPercent: 0, tag: "Local Author", desc: "Pocket guide to regional trails, flora & historic corners." }
        ]
      }
    ],

    campaigns: [
      {
        id: "cmp-1",
        ownerId: "usr-elena",
        shopId: "hearth-crumb",
        shopName: "Hearth & Crumb Bakery",
        product: "Morning Pastry Box (6 pcs)",
        techniqueId: "flash-sale",
        techniqueName: "Flash Sale Urgency",
        discount: 20,
        code: "DAWN20",
        duration: "48 Hours",
        headline: "20% Off Morning Pastry Box — 48 Hours Only!",
        hook: "Fresh batch, limited time. Stop by Hearth & Crumb before this offer expires and save 20% on our 6-piece Morning Pastry Box.",
        boosted: true,
        serviceFee: 0,
        feeNote: "Covered by Growth credit",
        estimatedReach: 2450,
        views: 1480,
        claims: 92,
        status: "Active",
        createdAt: "2026-12-26"
      },
      {
        id: "cmp-2",
        ownerId: "usr-david",
        shopId: "roast-linden",
        shopName: "Roast & Linden Coffee",
        product: "Pour-Over + 250g Bean Bundle",
        techniqueId: "bundle-save",
        techniqueName: "Bundle & Save Combo",
        discount: 15,
        code: "BREWPAIR15",
        duration: "7 Days",
        headline: "Bundle & Save 15% on Pour-Over + Bean Bag",
        hook: "Favorites work better together. Pair any seasonal pour-over with our micro-lot roast at Roast & Linden and save 15%.",
        boosted: true,
        serviceFee: 0,
        feeNote: "Covered by Pro credit",
        estimatedReach: 3100,
        views: 2105,
        claims: 134,
        status: "Active",
        createdAt: "2026-12-24"
      },
      {
        id: "cmp-3",
        ownerId: "usr-amara",
        shopId: "kiln-loom",
        shopName: "Kiln & Loom Studio",
        product: "Speckled Stoneware Mug Pair",
        techniqueId: "first-visit",
        techniqueName: "First-Visit Welcome",
        discount: 15,
        code: "WELCOME15",
        duration: "14 Days",
        headline: "New to Kiln & Loom? Take 15% Off",
        hook: "We're your neighborhood hidden gem! Show code WELCOME15 on your first order of our Speckled Stoneware Mug Pair.",
        boosted: false,
        serviceFee: 0,
        feeNote: "Organic listing ($0)",
        estimatedReach: 1120,
        views: 840,
        claims: 47,
        status: "Active",
        createdAt: "2026-12-22"
      },
      {
        id: "cmp-4",
        ownerId: "usr-meiling",
        shopId: "solis-apothecary",
        shopName: "Solis Botanical Apothecary",
        product: "Eucalyptus Olive Bar Trio",
        techniqueId: "local-spotlight",
        techniqueName: "Local Spotlight Story",
        discount: 25,
        code: "LOCALSOAP25",
        duration: "7 Days",
        headline: "Meet the Maker: Eucalyptus Bar Trio at Solis",
        hook: "Hand-cured right here in Maple Street District. Support small this week and enjoy 25% off our gentle Olive Bar Trio.",
        boosted: true,
        serviceFee: 5,
        feeNote: "Boost fee paid ($5.00)",
        estimatedReach: 2200,
        views: 1190,
        claims: 63,
        status: "Active",
        createdAt: "2026-12-25"
      }
    ],

    transactions: [
      {
        id: "PM-1048",
        date: "2026-12-28",
        shopId: "hearth-crumb",
        shopName: "Hearth & Crumb Bakery",
        customerName: "Walk-in Neighbor",
        item: "Morning Pastry Box (6 pcs) · DAWN20",
        type: "order",
        gross: 19.20,
        commissionRate: 0.05,
        commissionFee: 0.96,
        serviceFee: 0.00,
        netPayout: 18.24,
        status: "Paid"
      },
      {
        id: "PM-1047",
        date: "2026-12-27",
        shopId: "roast-linden",
        shopName: "Roast & Linden Coffee",
        customerName: "Sofia Lim",
        item: "Pour-Over + 250g Bean Bundle · BREWPAIR15",
        type: "order",
        gross: 37.40,
        commissionRate: 0.025,
        commissionFee: 0.94,
        serviceFee: 0.00,
        netPayout: 36.46,
        status: "Paid"
      },
      {
        id: "PM-1046",
        date: "2026-12-27",
        shopId: "kiln-loom",
        shopName: "Kiln & Loom Studio",
        customerName: "Marcus Rivera",
        item: "Speckled Stoneware Mug Pair · WELCOME15",
        type: "order",
        gross: 40.80,
        commissionRate: 0.05,
        commissionFee: 2.04,
        serviceFee: 0.00,
        netPayout: 38.76,
        status: "Paid"
      },
      {
        id: "PM-1045",
        date: "2026-12-26",
        shopId: "spoke-awl",
        shopName: "Spoke & Awl Workshop",
        customerName: "Daniel Tan",
        item: "Full Commuter Bike Tune-Up",
        type: "order",
        gross: 57.20,
        commissionRate: 0.08,
        commissionFee: 4.58,
        serviceFee: 0.00,
        netPayout: 52.62,
        status: "Pending"
      },
      {
        id: "PM-1044",
        date: "2026-12-25",
        shopId: "solis-apothecary",
        shopName: "Solis Botanical Apothecary",
        customerName: "Owner Ad Boost",
        item: "Local Spotlight Boost Fee (7 days)",
        type: "boost",
        gross: 5.00,
        commissionRate: 0.00,
        commissionFee: 0.00,
        serviceFee: 5.00,
        netPayout: 0.00,
        status: "Platform Fee"
      },
      {
        id: "PM-1043",
        date: "2026-12-25",
        shopId: "chapter-nook",
        shopName: "Chapter Nook Bookshop",
        customerName: "Grace Navarro",
        item: "Curated Staff Pick Duo",
        type: "order",
        gross: 32.40,
        commissionRate: 0.08,
        commissionFee: 2.59,
        serviceFee: 0.00,
        netPayout: 29.81,
        status: "Paid"
      }
    ],

    savedIds: ["hearth-crumb"]
  };

  function cloneSeed() {
    return JSON.parse(JSON.stringify(SEED));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneSeed();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed.shops) || !Array.isArray(parsed.users) || !Array.isArray(parsed.plans)) {
        return cloneSeed();
      }
      return parsed;
    } catch {
      return cloneSeed();
    }
  }

  function save(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // ignore storage quota errors
    }
  }

  function resetAll() {
    const fresh = cloneSeed();
    save(fresh);
    return fresh;
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setSession(user) {
    if (!user) {
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    const payload = {
      userId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      shopId: user.shopId || null
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  function authenticate(email, password, expectedRole) {
    const db = load();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const encoded = demoEncode(password);
    const user = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user) return { ok: false, error: "No account found for that email address." };
    if (user.status === "Disabled") return { ok: false, error: "This account has been disabled by an administrator." };
    if (user.passwordHash !== encoded) return { ok: false, error: "Incorrect password. Please try again." };
    if (expectedRole && user.role !== expectedRole) {
      return {
        ok: false,
        error: expectedRole === "admin"
          ? "This account is not an administrator. Please use the Owner Login tab."
          : "This is an admin account. Please use the Admin Login tab."
      };
    }
    setSession(user);
    return { ok: true, user };
  }

  function registerOwner(data) {
    const db = load();
    const cleanEmail = String(data.email || "").trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: "An account with this email already exists. Please log in instead." };
    }
    const userId = "usr-" + Date.now();
    const shopId = "shop-" + Date.now();
    const today = new Date().toISOString().slice(0, 10);

    const newShop = {
      id: shopId,
      ownerId: userId,
      name: data.shopName.trim(),
      category: data.category,
      neighborhood: data.neighborhood.trim(),
      address: data.address.trim(),
      hours: data.hours?.trim() || "Mon–Sat · 9:00 AM – 6:00 PM",
      openNow: true,
      featured: false,
      verified: false,
      status: "pending", // Requires Admin approval before going live publicly!
      rating: 5.0,
      reviews: 0,
      planId: data.planId || "starter",
      phone: data.phone.trim(),
      email: cleanEmail,
      owner: data.ownerName.trim(),
      tagline: data.tagline.trim(),
      story: `${data.shopName.trim()} joined Promotienda to reach nearby shoppers and promote local products.`,
      image: CATEGORY_IMAGES[data.category] || "./assets/shop-crafts.jpg",
      mapX: 18 + Math.round(Math.random() * 64),
      mapY: 22 + Math.round(Math.random() * 58),
      discountBadge: "New Local Shop",
      discountPercent: 0,
      monthlyViews: 0,
      products: [
        {
          id: "prod-" + Date.now(),
          name: data.firstProduct.trim(),
          price: Number(data.firstPrice) || 15.0,
          discountPercent: 0,
          tag: "Featured",
          desc: "Signature offering added during shop registration."
        }
      ]
    };

    const newUser = {
      id: userId,
      name: data.ownerName.trim(),
      email: cleanEmail,
      passwordHash: demoEncode(data.password),
      role: "owner",
      shopId,
      status: "Active",
      createdAt: today
    };

    db.users.push(newUser);
    db.shops.unshift(newShop);
    save(db);
    setSession(newUser);
    return { ok: true, user: newUser, shop: newShop };
  }

  function requireRole(role) {
    const sess = getSession();
    if (!sess || sess.role !== role) {
      const target = role === "admin" ? "./auth.html?mode=admin" : "./auth.html?mode=login";
      window.location.replace(target);
      return null;
    }
    const db = load();
    const user = db.users.find((u) => u.id === sess.userId);
    if (!user || user.status === "Disabled" || user.role !== role) {
      logout();
      window.location.replace(`./auth.html?mode=${role === "admin" ? "admin" : "login"}`);
      return null;
    }
    return user;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function money(num) {
    return "$" + Number(num || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function getPlan(db, planId) {
    return db.plans.find((p) => p.id === planId) || db.plans[0];
  }

  function getTechnique(db, id) {
    return db.adTechniques.find((t) => t.id === id) || db.adTechniques[0];
  }

  function toast(message, type = "default") {
    let wrap = document.getElementById("toastContainer");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = "toastContainer";
      wrap.className = "toast-container";
      wrap.setAttribute("aria-live", "polite");
      document.body.appendChild(wrap);
    }
    const el = document.createElement("div");
    el.className = "toast" + (type === "success" ? " success" : type === "error" ? " error" : "");
    el.innerHTML = `${type === "success" ? ICONS.check : ""}<span>${esc(message)}</span>`;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "all 0.2s ease";
      setTimeout(() => el.remove(), 220);
    }, 3100);
  }

  function copyText(text, msg = "Copied to clipboard!") {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast(msg, "success")).catch(() => fallbackCopy(text, msg));
    } else {
      fallbackCopy(text, msg);
    }
  }

  function fallbackCopy(text, msg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    toast(msg, "success");
  }

  window.PromotiendaStore = {
    ICONS,
    CATEGORY_IMAGES,
    load,
    save,
    resetAll,
    getSession,
    setSession,
    logout,
    authenticate,
    registerOwner,
    requireRole,
    esc,
    money,
    getPlan,
    getTechnique,
    toast,
    copyText
  };
})();
