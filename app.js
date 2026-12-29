/* =========================================================
   Promotienda — Centralized Web-Based System Logic
   Pure vanilla JS + localStorage persistence.
   ========================================================= */

(function () {
  "use strict";

  const STORAGE_KEY = "promotienda_state_v1";
  const SEED = window.PROMOTIENDA_SEED;

  const ICONS = {
    star: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.27 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"/></svg>`,
    heart: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    heartFill: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    bolt: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    layers: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
    sparkles: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/></svg>`,
    repeat: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
    calendar: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
    pin: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`
  };

  function cloneSeed() {
    return JSON.parse(JSON.stringify({
      shops: SEED.shops,
      campaigns: SEED.campaigns,
      transactions: SEED.transactions,
      savedIds: ["hearth-crumb"]
    }));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneSeed();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed.shops) || !Array.isArray(parsed.campaigns)) {
        return cloneSeed();
      }
      return parsed;
    } catch {
      return cloneSeed();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }

  // Transient UI state
  const ui = {
    route: "home",
    discover: {
      search: "",
      category: "all",
      discountOnly: false,
      openOnly: false,
      savedOnly: false,
      sort: "recommended",
      layout: "map",
      hoveredShopId: null
    },
    studio: {
      shopId: state.shops[0]?.id || "",
      productId: state.shops[0]?.products[0]?.id || "",
      customProduct: "",
      techniqueId: SEED.adTechniques[0].id,
      discount: 20,
      code: "LOCAL20",
      duration: "7 Days",
      boosted: false,
      previewTab: "card"
    },
    pricing: {
      billing: "monthly"
    },
    portal: {
      shopFilter: "all",
      tab: "campaigns"
    },
    modalShopTab: "products"
  };

  // ---------- Helpers ----------
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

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

  function getPlan(planId) {
    return SEED.plans.find((p) => p.id === planId) || SEED.plans[0];
  }

  function getShop(shopId) {
    return state.shops.find((s) => s.id === shopId);
  }

  function getTechnique(id) {
    return SEED.adTechniques.find((t) => t.id === id) || SEED.adTechniques[0];
  }

  function toast(message, type = "default") {
    const wrap = $("#toastContainer");
    const el = document.createElement("div");
    el.className = "toast" + (type === "success" ? " success" : "");
    el.innerHTML = `${type === "success" ? ICONS.check : ""}<span>${esc(message)}</span>`;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      el.style.transition = "all 0.2s ease";
      setTimeout(() => el.remove(), 220);
    }, 3000);
  }

  function updateSavedBadge() {
    $("#savedCount").textContent = state.savedIds.length;
  }

  function copyText(text, successMsg = "Copied to clipboard!") {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast(successMsg, "success")).catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    toast(successMsg, "success");
  }

  // ---------- Routing ----------
  function navigate(route, scrollTop = true) {
    const valid = ["home", "discover", "ad-studio", "pricing", "portal"];
    if (!valid.includes(route)) route = "home";
    ui.route = route;

    $$(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${route}`));
    $$(".nav-link").forEach((btn) => btn.classList.toggle("active", btn.dataset.route === route));
    $("#navLinks").classList.remove("mobile-open");

    if (history.replaceState) {
      history.replaceState(null, "", `#${route}`);
    }

    if (route === "home") renderHome();
    if (route === "discover") renderDiscover();
    if (route === "ad-studio") renderAdStudio();
    if (route === "pricing") renderPricing();
    if (route === "portal") renderPortal();

    if (scrollTop) window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------- Shop Card Builder ----------
  function shopCardHTML(shop, extraClass = "") {
    const isSaved = state.savedIds.includes(shop.id);
    const activeDeals = state.campaigns.filter((c) => c.shopId === shop.id && c.status === "Active");
    const badgeText = activeDeals.length
      ? `${activeDeals[0].discount}% OFF · ${activeDeals[0].code}`
      : shop.discountBadge || (shop.featured ? "Spotlight" : "");

    return `
      <article class="shop-card ${extraClass}" data-shop-id="${esc(shop.id)}" tabindex="0">
        <div class="shop-media">
          <img src="${esc(shop.image)}" alt="${esc(shop.name)}" loading="lazy" />
          ${badgeText ? `<span class="shop-badge-top ${shop.featured && !activeDeals.length ? "spotlight" : ""}">${esc(badgeText)}</span>` : ""}
          <button class="save-heart ${isSaved ? "saved" : ""}" type="button" data-save-shop="${esc(shop.id)}" aria-label="${isSaved ? "Remove from saved" : "Save shop"}">
            ${isSaved ? ICONS.heartFill : ICONS.heart}
          </button>
        </div>
        <div class="shop-body">
          <div class="shop-meta">
            <span class="cat-pill">${esc(shop.category)}</span>
            <span class="rating">${ICONS.star} ${Number(shop.rating).toFixed(1)} <span style="font-weight:500;color:var(--ink-muted);">(${shop.reviews})</span></span>
          </div>
          <h3>${esc(shop.name)}</h3>
          <p class="shop-tagline">${esc(shop.tagline)}</p>
          <div class="shop-footer">
            <span>${ICONS.pin} ${esc(shop.neighborhood)}</span>
            <span class="${shop.openNow ? "status-open" : "status-closed"}">${shop.openNow ? "Open now" : "Opens tomorrow"}</span>
          </div>
        </div>
      </article>
    `;
  }

  function bindShopCardEvents(container) {
    container.querySelectorAll("[data-save-shop]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const id = btn.dataset.saveShop;
        if (state.savedIds.includes(id)) {
          state.savedIds = state.savedIds.filter((x) => x !== id);
          toast("Removed from saved shops");
        } else {
          state.savedIds.push(id);
          toast("Saved to your local favorites", "success");
        }
        saveState();
        updateSavedBadge();
        if (ui.route === "home") renderHome();
        if (ui.route === "discover") renderDiscover();
      });
    });

    container.querySelectorAll(".shop-card").forEach((card) => {
      card.addEventListener("click", () => openShopModal(card.dataset.shopId));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openShopModal(card.dataset.shopId);
        }
      });
      card.addEventListener("mouseenter", () => {
        const id = card.dataset.shopId;
        $$(".map-pin").forEach((p) => p.classList.toggle("active", p.dataset.pinShop === id));
      });
      card.addEventListener("mouseleave", () => {
        $$(".map-pin").forEach((p) => p.classList.remove("active"));
      });
    });
  }

  // ---------- HOME VIEW ----------
  function renderHome() {
    $("#statShopCount").textContent = state.shops.length;
    const activeCampaigns = state.campaigns.filter((c) => c.status === "Active");
    $("#statCampaignCount").textContent = activeCampaigns.length;

    const featured = state.shops.filter((s) => s.featured).slice(0, 3);
    const featuredGrid = $("#featuredShopsGrid");
    featuredGrid.innerHTML = (featured.length ? featured : state.shops.slice(0, 3)).map((s) => shopCardHTML(s)).join("");
    bindShopCardEvents(featuredGrid);

    const dealsStrip = $("#homeDealsStrip");
    dealsStrip.innerHTML = activeCampaigns.slice(0, 4).map((c) => `
      <div class="deal-card">
        <div class="deal-top">
          <span class="deal-off">${c.discount}% OFF</span>
          <span class="deal-technique-pill">${esc(c.techniqueName.split(" ")[0])}</span>
        </div>
        <h4>${esc(c.product)}</h4>
        <div class="deal-shop">${esc(c.shopName)} · ${esc(c.duration)}</div>
        <div class="deal-code-row">
          <span class="code-chip">${esc(c.code)}</span>
          <button class="btn btn-outline btn-sm" type="button" data-copy-deal="${esc(c.code)}" data-deal-shop="${esc(c.shopId)}">Copy</button>
        </div>
      </div>
    `).join("");

    dealsStrip.querySelectorAll("[data-copy-deal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        copyText(btn.dataset.copyDeal, `Coupon ${btn.dataset.copyDeal} copied!`);
      });
    });

    const techGrid = $("#homeTechniquesGrid");
    techGrid.innerHTML = SEED.adTechniques.map((t) => `
      <article class="tech-card">
        <div class="tech-card-head">
          <span class="tech-icon">${ICONS[t.icon] || ICONS.bolt}</span>
          <span class="tech-tag">${esc(t.shortTag)}</span>
        </div>
        <h3>${esc(t.name)}</h3>
        <p>${esc(t.description)}</p>
        <div class="tech-best">
          <strong>Best for:</strong> ${esc(t.bestFor)}
          <div style="margin-top:10px;">
            <button class="btn btn-outline btn-sm" type="button" data-launch-tech="${esc(t.id)}">Use This Technique →</button>
          </div>
        </div>
      </article>
    `).join("");

    techGrid.querySelectorAll("[data-launch-tech]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.studio.techniqueId = btn.dataset.launchTech;
        const tech = getTechnique(btn.dataset.launchTech);
        ui.studio.discount = tech.defaultDiscount;
        ui.studio.duration = tech.defaultDuration;
        navigate("ad-studio");
      });
    });
  }

  // ---------- DISCOVER VIEW ----------
  function getFilteredShops() {
    const q = ui.discover.search.trim().toLowerCase();
    let list = state.shops.filter((shop) => {
      if (ui.discover.category !== "all" && shop.category !== ui.discover.category) return false;
      if (ui.discover.openOnly && !shop.openNow) return false;
      if (ui.discover.savedOnly && !state.savedIds.includes(shop.id)) return false;
      if (ui.discover.discountOnly) {
        const hasCamp = state.campaigns.some((c) => c.shopId === shop.id && c.status === "Active");
        if (!hasCamp && !(shop.discountPercent > 0)) return false;
      }
      if (q) {
        const hay = [
          shop.name,
          shop.category,
          shop.neighborhood,
          shop.tagline,
          shop.story,
          shop.discountBadge,
          ...shop.products.map((p) => `${p.name} ${p.desc} ${p.tag}`)
        ].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (ui.discover.sort === "rating") list.sort((a, b) => b.rating - a.rating);
    else if (ui.discover.sort === "discount") list.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
    else if (ui.discover.sort === "views") list.sort((a, b) => (b.monthlyViews || 0) - (a.monthlyViews || 0));
    else list.sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating);

    return list;
  }

  function renderDiscover() {
    // Chips
    const chipWrap = $("#categoryChips");
    chipWrap.innerHTML = SEED.categories.map((cat) => `
      <button type="button" class="chip ${ui.discover.category === cat.id ? "active" : ""}" data-cat="${esc(cat.id)}">
        ${esc(cat.label)}
      </button>
    `).join("");

    chipWrap.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.discover.category = btn.dataset.cat;
        renderDiscover();
      });
    });

    $("#discoverSearch").value = ui.discover.search;
    $("#discoverSort").value = ui.discover.sort;
    $("#filterDiscountBtn").classList.toggle("active", ui.discover.discountOnly);
    $("#filterOpenBtn").classList.toggle("active", ui.discover.openOnly);
    $("#filterSavedBtn").classList.toggle("active", ui.discover.savedOnly);
    $("#layoutMapBtn").classList.toggle("active", ui.discover.layout === "map");
    $("#layoutGridBtn").classList.toggle("active", ui.discover.layout === "grid");

    const split = $("#discoverSplit");
    const mapPanel = $("#discoverMapPanel");
    const grid = $("#discoverShopsGrid");
    if (ui.discover.layout === "map") {
      split.classList.add("with-map");
      mapPanel.style.display = "block";
      grid.className = "grid-2";
    } else {
      split.classList.remove("with-map");
      mapPanel.style.display = "none";
      grid.className = "grid-3";
    }

    const filtered = getFilteredShops();
    $("#discoverResultCount").textContent = `Showing ${filtered.length} local ${filtered.length === 1 ? "business" : "businesses"}`;

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <h3>No local shops matched those filters</h3>
          <p>Try clearing a filter or searching a broader term like "coffee", "soap", or "repair".</p>
          <button class="btn btn-outline" type="button" id="clearFiltersBtn">Reset All Filters</button>
        </div>
      `;
      $("#clearFiltersBtn").addEventListener("click", () => {
        ui.discover.search = "";
        ui.discover.category = "all";
        ui.discover.discountOnly = false;
        ui.discover.openOnly = false;
        ui.discover.savedOnly = false;
        renderDiscover();
      });
    } else {
      grid.innerHTML = filtered.map((s) => shopCardHTML(s)).join("");
      bindShopCardEvents(grid);
    }

    // Sync Map pins
    const pinsLayer = $("#mapPinsLayer");
    pinsLayer.innerHTML = filtered.map((s) => `
      <button type="button" class="map-pin" data-pin-shop="${esc(s.id)}" style="left:${s.mapX}%;top:${s.mapY}%;">
        ${ICONS.pin} ${esc(s.name.split(" ")[0])}
      </button>
    `).join("");

    pinsLayer.querySelectorAll(".map-pin").forEach((pin) => {
      pin.addEventListener("click", () => openShopModal(pin.dataset.pinShop));
      pin.addEventListener("mouseenter", () => {
        const id = pin.dataset.pinShop;
        $$("#discoverShopsGrid .shop-card").forEach((c) => c.classList.toggle("highlighted", c.dataset.shopId === id));
      });
      pin.addEventListener("mouseleave", () => {
        $$("#discoverShopsGrid .shop-card").forEach((c) => c.classList.remove("highlighted"));
      });
    });
  }

  // ---------- STOREFRONT MODAL ----------
  function openShopModal(shopId, defaultTab = "products") {
    const shop = getShop(shopId);
    if (!shop) return;
    ui.modalShopTab = defaultTab;

    // Increment view counter slightly for live feel
    shop.monthlyViews = (shop.monthlyViews || 0) + 1;
    saveState();

    const modal = $("#shopModal");
    renderShopModalBody(shop);
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  function renderShopModalBody(shop) {
    const plan = getPlan(shop.planId);
    const activeDeals = state.campaigns.filter((c) => c.shopId === shop.id && c.status === "Active");
    const isSaved = state.savedIds.includes(shop.id);

    const tabContent = (() => {
      if (ui.modalShopTab === "deals") {
        if (!activeDeals.length) {
          return `<div class="empty-state" style="padding:32px;"><p style="margin:0;">No active promo codes yet. Owners can launch one in seconds via Ad Studio.</p><button class="btn btn-primary btn-sm" style="margin-top:14px;" type="button" id="modalLaunchAdBtn">Create Promotion</button></div>`;
        }
        return activeDeals.map((c) => `
          <div class="product-row">
            <div>
              <span class="eyebrow amber" style="font-size:0.68rem;">${esc(c.techniqueName)}</span>
              <h4 style="margin-top:6px;font-size:1.05rem;">${esc(c.headline)}</h4>
              <p style="margin:4px 0 0;font-size:0.86rem;color:var(--ink-soft);">${esc(c.hook)}</p>
              <div style="margin-top:8px;display:flex;align-items:center;gap:10px;">
                <span class="code-chip">${esc(c.code)}</span>
                <span style="font-size:0.8rem;color:var(--ink-muted);">${c.discount}% off · ${esc(c.duration)}</span>
              </div>
            </div>
            <button class="btn btn-outline btn-sm" type="button" data-copy-modal-code="${esc(c.code)}">Copy Code</button>
          </div>
        `).join("");
      }

      if (ui.modalShopTab === "contact") {
        return `
          <p style="color:var(--ink-soft);margin-top:0;">${esc(shop.story)}</p>
          <div class="checkout-summary" style="margin-top:16px;">
            <div class="summary-row"><span>Owner</span><strong>${esc(shop.owner)}</strong></div>
            <div class="summary-row"><span>Address</span><strong>${esc(shop.address)}, ${esc(shop.neighborhood)}</strong></div>
            <div class="summary-row"><span>Hours</span><strong>${esc(shop.hours)}</strong></div>
            <div class="summary-row"><span>Phone</span><strong>${esc(shop.phone)}</strong></div>
            <div class="summary-row"><span>Email</span><strong>${esc(shop.email)}</strong></div>
            <div class="summary-row"><span>Promotienda Plan</span><strong>${esc(plan.name)} (${(plan.commissionRate * 100).toFixed(1)}% commission)</strong></div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
            <button class="btn btn-primary" type="button" id="modalCallBtn">Copy Phone Number</button>
            <button class="btn btn-outline" type="button" id="modalPromoteBtn">Promote in Ad Studio</button>
          </div>
        `;
      }

      // products
      return shop.products.map((p) => {
        const finalPrice = p.discountPercent ? p.price * (1 - p.discountPercent / 100) : p.price;
        return `
          <div class="product-row">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong>${esc(p.name)}</strong>
                ${p.tag ? `<span class="deal-technique-pill">${esc(p.tag)}</span>` : ""}
                ${p.discountPercent ? `<span class="status-pill paid">-${p.discountPercent}%</span>` : ""}
              </div>
              <p style="margin:4px 0 0;font-size:0.86rem;color:var(--ink-soft);">${esc(p.desc)}</p>
            </div>
            <div style="text-align:right;flex-shrink:0;">
              <div class="price-tag" style="margin-bottom:6px;">
                ${p.discountPercent ? `<span class="price-old">${money(p.price)}</span>` : ""}
                ${money(finalPrice)}
              </div>
              <button class="btn btn-dark btn-sm" type="button" data-order-product="${esc(p.id)}">Order &amp; See Fee</button>
            </div>
          </div>
        `;
      }).join("");
    })();

    $("#shopModalContent").innerHTML = `
      <div class="modal-hero">
        <img src="${esc(shop.image)}" alt="${esc(shop.name)}" />
        <div class="modal-hero-scrim">
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;">
            <span class="eyebrow" style="background:rgba(255,255,255,0.2);color:#fff;">${esc(shop.category)}</span>
            ${shop.verified ? `<span class="eyebrow pine" style="background:#2d5a3d;color:#fff;">Verified Local</span>` : ""}
          </div>
          <h3 id="shopModalTitle">${esc(shop.name)}</h3>
          <div style="font-size:0.88rem;opacity:0.92;margin-top:4px;">
            ${esc(shop.neighborhood)} · ${ICONS.star} ${Number(shop.rating).toFixed(1)} (${shop.reviews} reviews) · ${shop.openNow ? "Open now" : "Opens tomorrow"}
          </div>
        </div>
      </div>
      <div class="modal-body">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px;">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="chip ${ui.modalShopTab === "products" ? "active" : ""}" data-shop-tab="products">Products &amp; Services (${shop.products.length})</button>
            <button type="button" class="chip ${ui.modalShopTab === "deals" ? "active" : ""}" data-shop-tab="deals">Active Deals (${activeDeals.length})</button>
            <button type="button" class="chip ${ui.modalShopTab === "contact" ? "active" : ""}" data-shop-tab="contact">Contact &amp; Story</button>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="modalSaveToggle">
            ${isSaved ? ICONS.heartFill : ICONS.heart} ${isSaved ? "Saved" : "Save Shop"}
          </button>
        </div>
        ${tabContent}
      </div>
    `;

    $$("#shopModalContent [data-shop-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.modalShopTab = btn.dataset.shopTab;
        renderShopModalBody(shop);
      });
    });

    $("#modalSaveToggle").addEventListener("click", () => {
      if (state.savedIds.includes(shop.id)) {
        state.savedIds = state.savedIds.filter((x) => x !== shop.id);
        toast("Removed from saved shops");
      } else {
        state.savedIds.push(shop.id);
        toast("Saved to your favorites!", "success");
      }
      saveState();
      updateSavedBadge();
      renderShopModalBody(shop);
    });

    $$("#shopModalContent [data-order-product]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prod = shop.products.find((p) => p.id === btn.dataset.orderProduct);
        if (prod) openOrderModal(shop, prod);
      });
    });

    $$("#shopModalContent [data-copy-modal-code]").forEach((btn) => {
      btn.addEventListener("click", () => copyText(btn.dataset.copyModalCode, `Copied ${btn.dataset.copyModalCode}!`));
    });

    const launchBtn = $("#modalLaunchAdBtn");
    if (launchBtn) {
      launchBtn.addEventListener("click", () => {
        closeModal("shopModal");
        ui.studio.shopId = shop.id;
        ui.studio.productId = shop.products[0]?.id || "";
        navigate("ad-studio");
      });
    }

    const promoteBtn = $("#modalPromoteBtn");
    if (promoteBtn) {
      promoteBtn.addEventListener("click", () => {
        closeModal("shopModal");
        ui.studio.shopId = shop.id;
        ui.studio.productId = shop.products[0]?.id || "";
        navigate("ad-studio");
      });
    }

    const callBtn = $("#modalCallBtn");
    if (callBtn) {
      callBtn.addEventListener("click", () => copyText(shop.phone, `Copied phone: ${shop.phone}`));
    }
  }

  // ---------- SIMULATED ORDER + COMMISSION SPLIT MODAL ----------
  function openOrderModal(shop, product) {
    const plan = getPlan(shop.planId);
    const activeDeals = state.campaigns.filter((c) => c.shopId === shop.id && c.status === "Active");
    const basePrice = product.discountPercent ? product.price * (1 - product.discountPercent / 100) : product.price;
    const modal = $("#orderModal");

    let qty = 1;
    let appliedCode = activeDeals[0]?.code || "";

    function renderCheckout() {
      const subtotal = basePrice * qty;
      const dealMatch = activeDeals.find((c) => c.code.toUpperCase() === appliedCode.trim().toUpperCase());
      const couponSavings = dealMatch && !product.discountPercent ? subtotal * (dealMatch.discount / 100) : 0;
      const grossTotal = Math.max(0, subtotal - couponSavings);
      const commissionFee = grossTotal * plan.commissionRate;
      const ownerNet = grossTotal - commissionFee;

      $("#orderModalContent").innerHTML = `
        <span class="eyebrow pine">Demo Order · Live Fee Split</span>
        <h3 id="orderModalTitle" class="font-display" style="font-size:1.55rem;margin-top:8px;">${esc(product.name)}</h3>
        <p style="margin:4px 0 16px;font-size:0.88rem;color:var(--ink-muted);">Sold by <strong>${esc(shop.name)}</strong> (${esc(plan.name)})</p>

        <div class="form-grid" style="margin-bottom:14px;">
          <div class="field">
            <label for="orderQty">Quantity</label>
            <input id="orderQty" type="number" min="1" max="20" value="${qty}" />
          </div>
          <div class="field">
            <label for="orderCode">Promo Code (optional)</label>
            <input id="orderCode" type="text" value="${esc(appliedCode)}" placeholder="e.g. DAWN20" />
          </div>
        </div>

        <div class="checkout-summary">
          <div class="summary-row"><span>Customer Order Subtotal</span><strong>${money(subtotal)}</strong></div>
          ${couponSavings > 0 ? `<div class="summary-row" style="color:var(--pine);"><span>Promo Code Discount (${esc(dealMatch.code)})</span><strong>-${money(couponSavings)}</strong></div>` : ""}
          <div class="summary-row total"><span>Gross Sale Amount</span><strong>${money(grossTotal)}</strong></div>
          <div class="summary-row" style="color:var(--brand);font-size:0.85rem;">
            <span>Promotienda Commission (${(plan.commissionRate * 100).toFixed(1)}%)</span>
            <strong>-${money(commissionFee)}</strong>
          </div>
          <div class="summary-row" style="color:var(--pine);font-size:0.85rem;">
            <span>Estimated Payout to Shop Owner</span>
            <strong>${money(ownerNet)}</strong>
          </div>
        </div>

        <p style="font-size:0.78rem;color:var(--ink-muted);margin:0 0 16px;">
          Note: Placing this demo order logs the real commission calculation directly inside the Owner Portal's Commission Ledger.
        </p>

        <div style="display:flex;gap:10px;">
          <button class="btn btn-primary btn-lg" id="confirmOrderBtn" type="button" style="flex:1;">Confirm Demo Order</button>
          <button class="btn btn-outline btn-lg" type="button" data-close-modal="orderModal">Cancel</button>
        </div>
      `;

      $("#orderQty").addEventListener("change", (e) => {
        qty = Math.max(1, parseInt(e.target.value, 10) || 1);
        renderCheckout();
      });
      $("#orderCode").addEventListener("change", (e) => {
        appliedCode = e.target.value;
        renderCheckout();
      });

      $("#confirmOrderBtn").addEventListener("click", () => {
        const orderId = "PM-" + (1049 + state.transactions.length);
        const today = new Date().toISOString().slice(0, 10);
        state.transactions.unshift({
          id: orderId,
          date: today,
          shopId: shop.id,
          shopName: shop.name,
          item: `${product.name}${qty > 1 ? ` ×${qty}` : ""}${dealMatch ? ` · ${dealMatch.code}` : ""}`,
          gross: Number(grossTotal.toFixed(2)),
          commissionRate: plan.commissionRate,
          commissionFee: Number(commissionFee.toFixed(2)),
          serviceFee: 0,
          netPayout: Number(ownerNet.toFixed(2)),
          status: "Paid"
        });
        if (dealMatch) dealMatch.claims = (dealMatch.claims || 0) + 1;
        saveState();
        closeModal("orderModal");
        closeModal("shopModal");
        toast(`Order ${orderId} logged! Commission: ${money(commissionFee)}`, "success");
        if (ui.route === "portal") renderPortal();
      });
    }

    renderCheckout();
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  // ---------- AD STUDIO VIEW ----------
  function buildAdCopy() {
    const shop = getShop(ui.studio.shopId) || state.shops[0];
    const prod = shop.products.find((p) => p.id === ui.studio.productId) || shop.products[0];
    const productName = ui.studio.customProduct.trim() || prod?.name || "Featured Local Pick";
    const tech = getTechnique(ui.studio.techniqueId);
    const discount = Math.min(70, Math.max(5, Number(ui.studio.discount) || 15));
    const code = (ui.studio.code || "LOCAL15").trim().toUpperCase();
    const duration = ui.studio.duration;

    const fill = (tpl) => tpl
      .replaceAll("{discount}", discount)
      .replaceAll("{product}", productName)
      .replaceAll("{shop}", shop.name)
      .replaceAll("{duration}", duration)
      .replaceAll("{code}", code);

    const headline = fill(tech.headlineTemplate);
    const hook = fill(tech.hookTemplate);
    const cta = fill(tech.ctaTemplate);
    const tagSlug = shop.category.toLowerCase().replace(/[^a-z0-9]+/g, "");
    const hoodSlug = shop.neighborhood.toLowerCase().replace(/[^a-z0-9]+/g, "");
    const caption = `${headline}\n\n${hook}\n\n📍 ${shop.address}, ${shop.neighborhood}\n🕒 ${shop.hours}\n🏷️ Use code: ${code}\n\nFind us & claim on Promotienda!\n#ShopLocal #${tagSlug} #${hoodSlug} #Promotienda #SupportSmallBusiness`;

    const plan = getPlan(shop.planId);
    const baseReach = ui.studio.boosted ? 2100 : 880;
    const estReach = Math.round(baseReach * tech.reachMultiplier);
    const estClaims = Math.round((estReach * 0.042) * tech.conversionLift);
    const upfrontFee = ui.studio.boosted ? plan.adBoostFee : 0;

    return { shop, productName, tech, discount, code, duration, headline, hook, cta, caption, plan, estReach, estClaims, upfrontFee };
  }

  function renderAdStudio() {
    const shopSel = $("#studioShopSelect");
    shopSel.innerHTML = state.shops.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");
    if (!getShop(ui.studio.shopId)) ui.studio.shopId = state.shops[0].id;
    shopSel.value = ui.studio.shopId;

    const currentShop = getShop(ui.studio.shopId);
    const prodSel = $("#studioProductSelect");
    prodSel.innerHTML = currentShop.products.map((p) => `<option value="${esc(p.id)}">${esc(p.name)} (${money(p.price)})</option>`).join("");
    if (!currentShop.products.some((p) => p.id === ui.studio.productId)) {
      ui.studio.productId = currentShop.products[0]?.id || "";
    }
    prodSel.value = ui.studio.productId;

    $("#studioCustomProduct").value = ui.studio.customProduct;
    $("#studioDiscount").value = ui.studio.discount;
    $("#studioCode").value = ui.studio.code;
    $("#studioDuration").value = ui.studio.duration;

    // Technique Picker
    const picker = $("#studioTechniquePicker");
    picker.innerHTML = SEED.adTechniques.map((t) => `
      <button type="button" class="tech-option ${ui.studio.techniqueId === t.id ? "active" : ""}" data-pick-tech="${esc(t.id)}">
        <strong>${esc(t.name)}</strong>
        <span>${esc(t.shortTag)} · ${esc(t.defaultDiscount)}% suggested</span>
      </button>
    `).join("");

    picker.querySelectorAll("[data-pick-tech]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.studio.techniqueId = btn.dataset.pickTech;
        const tech = getTechnique(btn.dataset.pickTech);
        ui.studio.discount = tech.defaultDiscount;
        $("#studioDiscount").value = tech.defaultDiscount;
        renderAdStudio();
      });
    });

    $("#boostOrganicCard").classList.toggle("active", !ui.studio.boosted);
    $("#boostPaidCard").classList.toggle("active", ui.studio.boosted);

    $$(".preview-tabs button").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.preview === ui.studio.previewTab);
    });

    updateStudioPreview();
  }

  function updateStudioPreview() {
    const ad = buildAdCopy();
    $("#boostFeeLabel").textContent = `${money(ad.plan.adBoostFee)} service fee`;
    $("#estReach").textContent = ad.estReach.toLocaleString();
    $("#estClaims").textContent = ad.estClaims.toLocaleString();
    $("#estCommission").textContent = `${(ad.plan.commissionRate * 100).toFixed(1)}%`;
    $("#estUpfrontFee").textContent = ui.studio.boosted ? `${money(ad.upfrontFee)} (Spotlight Boost)` : "$0.00 (Organic)";
    $("#estPlanBadge").textContent = ad.plan.name;

    const wrap = $("#studioPreviewContainer");
    if (ui.studio.previewTab === "flyer") {
      wrap.innerHTML = `
        <div class="flyer-preview">
          <div class="flyer-border-inner">
            <div class="flyer-kicker">${esc(ad.tech.name)} · ${esc(ad.shop.neighborhood)}</div>
            <h3 class="font-display" style="font-size:1.45rem;margin-top:8px;">${esc(ad.shop.name)}</h3>
            <div class="flyer-big-discount">${ad.discount}% OFF</div>
            <div style="font-weight:700;font-size:1.05rem;margin-bottom:10px;">${esc(ad.productName)}</div>
            <p style="font-size:0.86rem;color:var(--ink-soft);max-width:340px;margin:0 auto 14px;">${esc(ad.hook)}</p>
            <span class="code-chip" style="font-size:0.95rem;padding:7px 16px;">CODE: ${esc(ad.code)}</span>
            <div style="font-size:0.78rem;color:var(--ink-muted);margin-top:14px;">
              ${esc(ad.shop.address)} · ${esc(ad.shop.hours)} · Valid ${esc(ad.duration)}
            </div>
          </div>
        </div>
      `;
    } else if (ui.studio.previewTab === "social") {
      wrap.innerHTML = `<div class="caption-preview">${esc(ad.caption)}</div>`;
    } else {
      wrap.innerHTML = `
        <div class="ad-preview-card">
          <div class="ad-preview-banner">
            <img src="${esc(ad.shop.image)}" alt="${esc(ad.shop.name)}" />
            <div class="ad-preview-overlay">
              <div class="ad-badge-row">
                <span class="ad-discount-stamp">${ad.discount}% OFF</span>
                <span class="ad-tech-stamp">${esc(ad.tech.shortTag)} · ${esc(ad.duration)}</span>
              </div>
              <div>
                <div style="font-size:0.78rem;opacity:0.9;">${esc(ad.shop.name)} · ${esc(ad.shop.neighborhood)}</div>
              </div>
            </div>
          </div>
          <div class="ad-preview-body">
            <h4>${esc(ad.headline)}</h4>
            <p>${esc(ad.hook)}</p>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:12px;border-top:1px solid var(--border);">
              <span class="code-chip">${esc(ad.code)}</span>
              <span class="btn btn-primary btn-sm" style="pointer-events:none;">${esc(ad.cta)}</span>
            </div>
          </div>
        </div>
      `;
    }
  }

  // ---------- PRICING & COMMISSION CALCULATOR ----------
  function renderPricing() {
    const isAnnual = ui.pricing.billing === "annual";
    $("#billMonthlyBtn").classList.toggle("active", !isAnnual);
    $("#billAnnualBtn").classList.toggle("active", isAnnual);

    const calcSel = $("#calcPlanSelect");
    const savedPlan = calcSel.value || "growth";
    calcSel.innerHTML = SEED.plans.map((p) => {
      const price = isAnnual ? p.annualPrice : p.monthlyPrice;
      const comm = (p.commissionRate * 100).toFixed(p.commissionRate % 0.01 === 0 ? 0 : 1);
      return `<option value="${esc(p.id)}">${esc(p.name)} ($${price}/mo${isAnnual && price > 0 ? " billed yearly" : ""} · ${comm}% commission)</option>`;
    }).join("");
    calcSel.value = savedPlan;

    const grid = $("#pricingPlansGrid");
    grid.innerHTML = SEED.plans.map((p) => {
      const price = isAnnual ? p.annualPrice : p.monthlyPrice;
      return `
        <article class="plan-card ${p.recommended ? "recommended" : ""}">
          <span class="plan-badge">${esc(p.badge)}</span>
          <h3>${esc(p.name)}</h3>
          <p class="plan-tagline">${esc(p.tagline)}</p>
          <div class="plan-price">
            <strong>$${price}</strong>
            <span style="color:var(--ink-muted);font-size:0.9rem;">/ month${isAnnual && price > 0 ? " (billed yearly)" : ""}</span>
          </div>
          <div class="plan-commission-pill">${(p.commissionRate * 100).toFixed(1)}% sales commission</div>
          <ul class="plan-features">
            ${p.features.map((f) => `<li>${ICONS.check}<span>${esc(f)}</span></li>`).join("")}
          </ul>
          <button class="btn ${p.recommended ? "btn-primary" : "btn-outline"} btn-block" type="button" data-select-plan="${esc(p.id)}">
            ${p.monthlyPrice === 0 ? "Start Free" : `Select ${esc(p.name)}`}
          </button>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-select-plan]").forEach((btn) => {
      btn.addEventListener("click", () => {
        $("#calcPlanSelect").value = btn.dataset.selectPlan;
        updateCalculator();
        $("#regPlan").value = btn.dataset.selectPlan;
        toast(`Selected ${getPlan(btn.dataset.selectPlan).name} in calculator`, "success");
      });
    });

    $("#feeScheduleBody").innerHTML = SEED.feeSchedule.map((row) => `
      <tr>
        <td><strong>${esc(row.item)}</strong></td>
        <td>${esc(row.starter)}</td>
        <td>${esc(row.growth)}</td>
        <td>${esc(row.pro)}</td>
        <td style="color:var(--ink-muted);font-size:0.84rem;">${esc(row.note)}</td>
      </tr>
    `).join("");

    updateCalculator();
  }

  function updateCalculator() {
    const aov = Number($("#calcAvgOrder").value);
    const orders = Number($("#calcOrders").value);
    const boosts = Number($("#calcBoosts").value);
    const selectedId = $("#calcPlanSelect").value;
    const isAnnual = ui.pricing.billing === "annual";

    $("#calcAvgOrderVal").textContent = `$${aov}`;
    $("#calcOrdersVal").textContent = `${orders} orders`;
    $("#calcBoostsVal").textContent = `${boosts} ${boosts === 1 ? "boost" : "boosts"}`;

    const gross = aov * orders;

    function calcFor(plan) {
      const sub = isAnnual ? plan.annualPrice : plan.monthlyPrice;
      const paidBoosts = Math.max(0, boosts - plan.monthlyBoostCredits);
      const boostFees = paidBoosts * plan.adBoostFee;
      const comm = gross * plan.commissionRate;
      const totalFees = sub + boostFees + comm;
      const net = Math.max(0, gross - totalFees);
      return { plan, sub, boostFees, comm, totalFees, net };
    }

    const comparisons = SEED.plans.map(calcFor);
    const current = comparisons.find((c) => c.plan.id === selectedId) || comparisons[1];
    const bestNet = Math.max(...comparisons.map((c) => c.net));
    const effRate = gross > 0 ? (current.totalFees / gross) * 100 : 0;

    $("#calcGross").textContent = money(gross);
    $("#calcNet").textContent = money(current.net);
    $("#calcCommFee").textContent = money(current.comm);
    $("#calcFixedFee").textContent = money(current.sub + current.boostFees);
    $("#calcSummaryLine").textContent = `Effective total Promotienda cost on ${current.plan.name}: ${effRate.toFixed(1)}% of gross sales (includes ${money(current.sub)} plan + ${money(current.boostFees)} extra ad boosts).`;

    $("#calcCompareBars").innerHTML = comparisons.map((c) => {
      const pct = gross > 0 ? Math.min(100, (c.net / gross) * 100) : 0;
      const isBest = Math.abs(c.net - bestNet) < 0.01;
      return `
        <div class="bar-row">
          <span style="color:${isBest ? "#f7c47a" : "#d6e0d9"};font-weight:${isBest ? "700" : "500"};">${esc(c.plan.name)}</span>
          <div class="bar-track"><div class="bar-fill ${isBest ? "best" : ""}" style="width:${pct.toFixed(1)}%"></div></div>
          <span style="text-align:right;font-weight:700;">${money(c.net)}</span>
        </div>
      `;
    }).join("");
  }

  // ---------- OWNER PORTAL ----------
  function renderPortal() {
    const sel = $("#portalShopFilter");
    const prev = ui.portal.shopFilter;
    sel.innerHTML = `<option value="all">All Registered Shops (${state.shops.length})</option>` +
      state.shops.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join("");
    sel.value = state.shops.some((s) => s.id === prev) ? prev : "all";
    ui.portal.shopFilter = sel.value;

    const matchShop = (id) => ui.portal.shopFilter === "all" || id === ui.portal.shopFilter;
    const shops = state.shops.filter((s) => matchShop(s.id));
    const campaigns = state.campaigns.filter((c) => matchShop(c.shopId));
    const txns = state.transactions.filter((t) => matchShop(t.shopId));

    const totalViews = shops.reduce((sum, s) => sum + (s.monthlyViews || 0), 0);
    const totalSales = txns.filter((t) => t.status !== "Platform Fee").reduce((sum, t) => sum + t.gross, 0);
    const totalFees = txns.reduce((sum, t) => sum + (t.commissionFee || 0) + (t.serviceFee || 0), 0);
    const totalNet = txns.reduce((sum, t) => sum + (t.netPayout || 0), 0);

    $("#portalKpiStrip").innerHTML = `
      <div class="kpi-card">
        <span>Total Local Views</span>
        <strong>${totalViews.toLocaleString()}</strong>
        <small>Across ${shops.length} ${shops.length === 1 ? "storefront" : "storefronts"}</small>
      </div>
      <div class="kpi-card">
        <span>Gross Promotienda Sales</span>
        <strong>${money(totalSales)}</strong>
        <small>${txns.filter((t) => t.status !== "Platform Fee").length} completed orders</small>
      </div>
      <div class="kpi-card">
        <span>Commissions &amp; Service Fees</span>
        <strong style="color:var(--brand);">${money(totalFees)}</strong>
        <small>Transparent fee &amp; boost total</small>
      </div>
      <div class="kpi-card">
        <span>Owner Net Payout</span>
        <strong style="color:var(--pine);">${money(totalNet)}</strong>
        <small>${campaigns.filter((c) => c.status === "Active").length} active ad campaigns</small>
      </div>
    `;

    $$("[data-portal-tab]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.portalTab === ui.portal.tab);
    });

    const body = $("#portalTabContent");

    if (ui.portal.tab === "ledger") {
      body.innerHTML = `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ref</th>
                <th>Date</th>
                <th>Shop</th>
                <th>Description</th>
                <th>Gross</th>
                <th>Commission / Fee</th>
                <th>Net Payout</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${txns.map((t) => {
                const fee = (t.commissionFee || 0) + (t.serviceFee || 0);
                const pillCls = t.status === "Paid" ? "paid" : t.status === "Pending" ? "pending" : "fee";
                return `
                  <tr>
                    <td><strong>${esc(t.id)}</strong></td>
                    <td>${esc(t.date)}</td>
                    <td>${esc(t.shopName)}</td>
                    <td>${esc(t.item)}</td>
                    <td>${money(t.gross)}</td>
                    <td style="color:var(--brand);font-weight:600;">${money(fee)} ${t.commissionRate ? `(${(t.commissionRate * 100).toFixed(1)}%)` : ""}</td>
                    <td style="color:var(--pine);font-weight:700;">${money(t.netPayout)}</td>
                    <td><span class="status-pill ${pillCls}">${esc(t.status)}</span></td>
                  </tr>
                `;
              }).join("") || `<tr><td colspan="8" style="text-align:center;color:var(--ink-muted);padding:28px;">No transactions recorded yet.</td></tr>`}
            </tbody>
          </table>
        </div>
      `;
      return;
    }

    if (ui.portal.tab === "products") {
      const targetShop = ui.portal.shopFilter === "all" ? state.shops[0] : getShop(ui.portal.shopFilter);
      body.innerHTML = `
        <div class="panel" style="margin-bottom:20px;">
          <h3 class="font-display" style="font-size:1.3rem;margin-bottom:14px;">Quick Add Product / Service to ${esc(targetShop.name)}</h3>
          <form id="addProductForm" class="form-grid" style="align-items:end;">
            <div class="field">
              <label for="newProdName">Product / Service Name</label>
              <input id="newProdName" required placeholder="e.g. Seasonal Honey Tart" />
            </div>
            <div class="field">
              <label for="newProdPrice">Price ($)</label>
              <input id="newProdPrice" type="number" step="0.01" min="1" required value="16.00" />
            </div>
            <div class="field">
              <label for="newProdDiscount">Discount % (optional)</label>
              <input id="newProdDiscount" type="number" min="0" max="70" value="0" />
            </div>
            <div class="field">
              <label for="newProdDesc">Short Description</label>
              <input id="newProdDesc" required placeholder="Baked fresh every morning" />
            </div>
            <div class="field full">
              <button class="btn btn-primary" type="submit">Add Item to Storefront</button>
            </div>
          </form>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Shop</th><th>Product / Service</th><th>Tag</th><th>Price</th><th>Discount</th></tr>
            </thead>
            <tbody>
              ${shops.flatMap((s) => s.products.map((p) => `
                <tr>
                  <td>${esc(s.name)}</td>
                  <td><strong>${esc(p.name)}</strong><div style="font-size:0.78rem;color:var(--ink-muted);">${esc(p.desc)}</div></td>
                  <td><span class="deal-technique-pill">${esc(p.tag || "Item")}</span></td>
                  <td><strong>${money(p.price)}</strong></td>
                  <td>${p.discountPercent ? `<span class="status-pill paid">${p.discountPercent}% OFF</span>` : "—"}</td>
                </tr>
              `)).join("")}
            </tbody>
          </table>
        </div>
      `;

      $("#addProductForm").addEventListener("submit", (e) => {
        e.preventDefault();
        targetShop.products.unshift({
          id: "p-" + Date.now(),
          name: $("#newProdName").value.trim(),
          price: Number($("#newProdPrice").value) || 10,
          discountPercent: Math.min(70, Math.max(0, Number($("#newProdDiscount").value) || 0)),
          tag: "New",
          desc: $("#newProdDesc").value.trim()
        });
        saveState();
        toast(`Added to ${targetShop.name}!`, "success");
        renderPortal();
      });
      return;
    }

    // Campaigns tab
    body.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Shop</th>
              <th>Campaign &amp; Technique</th>
              <th>Code</th>
              <th>Views / Claims</th>
              <th>Fee Status</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${campaigns.map((c) => `
              <tr>
                <td><strong>${esc(c.shopName)}</strong></td>
                <td>
                  <div style="font-weight:700;">${esc(c.product)}</div>
                  <div style="font-size:0.78rem;color:var(--ink-muted);">${esc(c.techniqueName)} · ${c.discount}% off (${esc(c.duration)})</div>
                </td>
                <td><span class="code-chip">${esc(c.code)}</span></td>
                <td>${(c.views || 0).toLocaleString()} / <strong>${(c.claims || 0).toLocaleString()}</strong></td>
                <td style="font-size:0.82rem;color:var(--ink-soft);">${esc(c.feeNote || (c.boosted ? money(c.serviceFee) : "Organic ($0)"))}</td>
                <td><span class="status-pill ${c.status === "Active" ? "active" : "paused"}">${esc(c.status)}</span></td>
                <td style="white-space:nowrap;">
                  <button class="btn btn-outline btn-sm" type="button" data-toggle-camp="${esc(c.id)}">${c.status === "Active" ? "Pause" : "Resume"}</button>
                  <button class="btn btn-ghost btn-sm" type="button" data-del-camp="${esc(c.id)}" style="color:var(--brand);">Delete</button>
                </td>
              </tr>
            `).join("") || `<tr><td colspan="7" style="text-align:center;color:var(--ink-muted);padding:28px;">No campaigns yet. Launch one from Ad Studio!</td></tr>`}
          </tbody>
        </table>
      </div>
    `;

    body.querySelectorAll("[data-toggle-camp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = state.campaigns.find((x) => x.id === btn.dataset.toggleCamp);
        if (c) {
          c.status = c.status === "Active" ? "Paused" : "Active";
          saveState();
          toast(`Campaign ${c.code} marked ${c.status}`);
          renderPortal();
        }
      });
    });

    body.querySelectorAll("[data-del-camp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.campaigns = state.campaigns.filter((x) => x.id !== btn.dataset.delCamp);
        saveState();
        toast("Campaign deleted");
        renderPortal();
      });
    });
  }

  // ---------- MODALS HELPERS ----------
  function openModal(id) {
    const el = $("#" + id);
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
  }

  function closeModal(id) {
    const el = $("#" + id);
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
  }

  function openSavedModal() {
    const list = $("#savedModalList");
    const saved = state.shops.filter((s) => state.savedIds.includes(s.id));
    if (!saved.length) {
      list.innerHTML = `<div class="empty-state" style="padding:28px;"><p style="margin:0;">Tap the heart icon on any shop card to bookmark neighborhood favorites here.</p></div>`;
    } else {
      list.innerHTML = saved.map((s) => `
        <div class="product-row">
          <div style="display:flex;align-items:center;gap:12px;">
            <img src="${esc(s.image)}" alt="${esc(s.name)}" style="width:54px;height:42px;object-fit:cover;border-radius:8px;" />
            <div>
              <strong>${esc(s.name)}</strong>
              <div style="font-size:0.8rem;color:var(--ink-muted);">${esc(s.category)} · ${esc(s.neighborhood)}</div>
            </div>
          </div>
          <button class="btn btn-outline btn-sm" type="button" data-open-saved="${esc(s.id)}">View</button>
        </div>
      `).join("");
      list.querySelectorAll("[data-open-saved]").forEach((btn) => {
        btn.addEventListener("click", () => {
          closeModal("savedModal");
          openShopModal(btn.dataset.openSaved);
        });
      });
    }
    openModal("savedModal");
  }

  // ---------- EVENT WIRING ----------
  function init() {
    updateSavedBadge();

    // Navigation buttons & links
    $$("[data-route]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        navigate(el.dataset.route);
      });
    });

    $("#mobileMenuBtn").addEventListener("click", () => {
      $("#navLinks").classList.toggle("mobile-open");
    });

    // Modal triggers
    ["listShopNavBtn", "ctaRegisterShopBtn", "discoverListShopBtn", "portalAddShopBtn", "footerRegisterBtn"].forEach((id) => {
      const btn = $("#" + id);
      if (btn) btn.addEventListener("click", () => openModal("registerModal"));
    });

    $("#openSavedBtn").addEventListener("click", openSavedModal);

    // Close modals
    $$("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });
    $$(".modal-backdrop").forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        $$(".modal-backdrop.open").forEach((m) => closeModal(m.id));
      }
    });

    // Hero search & floating deal
    $("#heroSearchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      ui.discover.search = $("#heroSearchInput").value.trim();
      navigate("discover");
    });
    $("#heroFloatingDeal").addEventListener("click", () => openShopModal("hearth-crumb", "deals"));

    // Discover controls
    $("#discoverSearch").addEventListener("input", (e) => {
      ui.discover.search = e.target.value;
      renderDiscover();
    });
    $("#discoverSort").addEventListener("change", (e) => {
      ui.discover.sort = e.target.value;
      renderDiscover();
    });
    $("#filterDiscountBtn").addEventListener("click", () => {
      ui.discover.discountOnly = !ui.discover.discountOnly;
      renderDiscover();
    });
    $("#filterOpenBtn").addEventListener("click", () => {
      ui.discover.openOnly = !ui.discover.openOnly;
      renderDiscover();
    });
    $("#filterSavedBtn").addEventListener("click", () => {
      ui.discover.savedOnly = !ui.discover.savedOnly;
      renderDiscover();
    });
    $("#layoutMapBtn").addEventListener("click", () => {
      ui.discover.layout = "map";
      renderDiscover();
    });
    $("#layoutGridBtn").addEventListener("click", () => {
      ui.discover.layout = "grid";
      renderDiscover();
    });

    // Ad Studio controls
    $("#studioShopSelect").addEventListener("change", (e) => {
      ui.studio.shopId = e.target.value;
      const shop = getShop(e.target.value);
      ui.studio.productId = shop?.products[0]?.id || "";
      renderAdStudio();
    });
    $("#studioProductSelect").addEventListener("change", (e) => {
      ui.studio.productId = e.target.value;
      updateStudioPreview();
    });
    $("#studioCustomProduct").addEventListener("input", (e) => {
      ui.studio.customProduct = e.target.value;
      updateStudioPreview();
    });
    $("#studioDiscount").addEventListener("input", (e) => {
      ui.studio.discount = e.target.value;
      updateStudioPreview();
    });
    $("#studioCode").addEventListener("input", (e) => {
      ui.studio.code = e.target.value.toUpperCase();
      updateStudioPreview();
    });
    $("#studioDuration").addEventListener("change", (e) => {
      ui.studio.duration = e.target.value;
      updateStudioPreview();
    });

    $("#boostOrganicCard").addEventListener("click", () => {
      ui.studio.boosted = false;
      renderAdStudio();
    });
    $("#boostPaidCard").addEventListener("click", () => {
      ui.studio.boosted = true;
      renderAdStudio();
    });

    $$(".preview-tabs button").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.studio.previewTab = btn.dataset.preview;
        $$(".preview-tabs button").forEach((b) => b.classList.toggle("active", b === btn));
        updateStudioPreview();
      });
    });

    $("#copyCaptionBtn").addEventListener("click", () => {
      const ad = buildAdCopy();
      copyText(ad.caption, "Social media caption & hashtags copied!");
    });

    $("#publishCampaignBtn").addEventListener("click", () => {
      const ad = buildAdCopy();
      const today = new Date().toISOString().slice(0, 10);
      state.campaigns.unshift({
        id: "cmp-" + Date.now(),
        shopId: ad.shop.id,
        shopName: ad.shop.name,
        product: ad.productName,
        techniqueId: ad.tech.id,
        techniqueName: ad.tech.name,
        discount: ad.discount,
        code: ad.code,
        duration: ad.duration,
        headline: ad.headline,
        hook: ad.hook,
        boosted: ui.studio.boosted,
        serviceFee: ad.upfrontFee,
        feeNote: ui.studio.boosted ? `Boost fee (${money(ad.upfrontFee)})` : "Organic listing ($0)",
        estimatedReach: ad.estReach,
        views: 12,
        claims: 0,
        status: "Active",
        createdAt: today
      });

      // Update shop discount badge so Discover highlights new promo
      ad.shop.discountBadge = `${ad.discount}% OFF ${ad.productName}`;
      ad.shop.discountPercent = Math.max(ad.shop.discountPercent || 0, ad.discount);

      if (ui.studio.boosted && ad.upfrontFee > 0) {
        state.transactions.unshift({
          id: "PM-" + (1049 + state.transactions.length),
          date: today,
          shopId: ad.shop.id,
          shopName: ad.shop.name,
          item: `Local Spotlight Boost (${ad.code})`,
          gross: ad.upfrontFee,
          commissionRate: 0,
          commissionFee: 0,
          serviceFee: ad.upfrontFee,
          netPayout: 0,
          status: "Platform Fee"
        });
      }

      saveState();
      toast(`Campaign "${ad.code}" published live!`, "success");
      navigate("portal");
    });

    // Pricing controls
    $("#billMonthlyBtn").addEventListener("click", () => {
      ui.pricing.billing = "monthly";
      renderPricing();
    });
    $("#billAnnualBtn").addEventListener("click", () => {
      ui.pricing.billing = "annual";
      renderPricing();
    });
    ["calcAvgOrder", "calcOrders", "calcBoosts", "calcPlanSelect"].forEach((id) => {
      $("#" + id).addEventListener("input", updateCalculator);
      $("#" + id).addEventListener("change", updateCalculator);
    });

    // Portal controls
    $("#portalShopFilter").addEventListener("change", (e) => {
      ui.portal.shopFilter = e.target.value;
      renderPortal();
    });
    $$("[data-portal-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ui.portal.tab = btn.dataset.portalTab;
        renderPortal();
      });
    });

    // Register New Business form
    $("#registerShopForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const catImages = {
        "Food & Bakery": "./assets/shop-bakery.jpg",
        "Coffee & Tea": "./assets/shop-coffee.jpg",
        "Fashion & Crafts": "./assets/shop-crafts.jpg",
        "Home & Repairs": "./assets/shop-repairs.jpg",
        "Wellness & Beauty": "./assets/shop-wellness.jpg",
        "Books & Gifts": "./assets/shop-books.jpg"
      };
      const name = $("#regName").value.trim();
      const category = $("#regCategory").value;
      const newShop = {
        id: "shop-" + Date.now(),
        name,
        category,
        neighborhood: $("#regNeighborhood").value.trim(),
        address: $("#regAddress").value.trim(),
        hours: "Mon–Sat · 9:00 AM – 6:00 PM",
        openNow: true,
        featured: true,
        verified: true,
        rating: 5.0,
        reviews: 1,
        planId: $("#regPlan").value,
        phone: $("#regPhone").value.trim(),
        email: $("#regEmail").value.trim(),
        owner: $("#regOwner").value.trim(),
        tagline: $("#regTagline").value.trim(),
        story: `${name} just joined Promotienda to connect with neighbors looking to shop local.`,
        image: catImages[category] || "./assets/shop-crafts.jpg",
        mapX: 18 + Math.round(Math.random() * 64),
        mapY: 22 + Math.round(Math.random() * 58),
        discountBadge: "New on Promotienda",
        discountPercent: 0,
        monthlyViews: 1,
        products: [
          {
            id: "prod-" + Date.now(),
            name: $("#regProduct").value.trim(),
            price: Number($("#regPrice").value) || 20,
            discountPercent: 0,
            tag: "Featured",
            desc: "Signature offering available directly through Promotienda."
          }
        ]
      };
      state.shops.unshift(newShop);
      ui.studio.shopId = newShop.id;
      ui.studio.productId = newShop.products[0].id;
      saveState();
      closeModal("registerModal");
      $("#registerShopForm").reset();
      toast(`${name} is now live on Promotienda!`, "success");
      navigate("discover");
    });

    // Newsletter & Reset
    $("#newsletterForm").addEventListener("submit", (e) => {
      e.preventDefault();
      e.target.reset();
      toast("Subscribed to the weekly local digest!", "success");
    });

    $("#footerResetDemoBtn").addEventListener("click", () => {
      state = cloneSeed();
      saveState();
      updateSavedBadge();
      toast("Demo data reset to defaults", "success");
      navigate(ui.route);
    });

    // Initial hash route
    const hash = (location.hash || "#home").replace("#", "");
    navigate(["home", "discover", "ad-studio", "pricing", "portal"].includes(hash) ? hash : "home", false);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
