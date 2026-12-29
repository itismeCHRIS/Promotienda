/* =========================================================
   Promotienda — Customer View Logic (No Login Required)
   Displays ONLY approved shops, products, and active promos.
   ========================================================= */

(function () {
  "use strict";

  const S = window.PromotiendaStore;
  const { ICONS, esc, money, toast, copyText } = S;
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  let db = S.load();

  const filter = {
    search: "",
    category: "all",
    discountOnly: false,
    openOnly: false,
    savedOnly: false,
    sort: "recommended",
    layout: "map"
  };

  let modalTab = "products";

  function approvedShops() {
    return db.shops.filter((s) => s.status === "approved");
  }

  function activePromos() {
    const okIds = new Set(approvedShops().map((s) => s.id));
    return db.campaigns.filter((c) => c.status === "Active" && okIds.has(c.shopId));
  }

  function syncSavedBadge() {
    const okIds = new Set(approvedShops().map((s) => s.id));
    const count = (db.savedIds || []).filter((id) => okIds.has(id)).length;
    $("#savedCount").textContent = count;
  }

  function syncPartnerLink() {
    const sess = S.getSession();
    const link = $("#partnerLoginLink");
    if (!link) return;
    if (sess && sess.role === "owner") {
      link.href = "./owner.html";
      link.textContent = "Owner Dashboard";
      link.className = "btn btn-dark btn-sm";
    } else if (sess && sess.role === "admin") {
      link.href = "./admin.html";
      link.textContent = "Admin Console";
      link.className = "btn btn-admin btn-sm";
    } else {
      link.href = "./auth.html?mode=login";
      link.textContent = "Partner Login";
      link.className = "btn btn-ghost btn-sm";
    }
  }

  function shopCardHTML(shop) {
    const isSaved = (db.savedIds || []).includes(shop.id);
    const promos = activePromos().filter((c) => c.shopId === shop.id);
    const badgeText = promos.length
      ? `${promos[0].discount}% OFF · ${promos[0].code}`
      : shop.discountBadge || (shop.featured ? "Featured" : "");

    return `
      <article class="shop-card" data-shop-id="${esc(shop.id)}" tabindex="0">
        <div class="shop-media">
          <img src="${esc(shop.image)}" alt="${esc(shop.name)}" loading="lazy" />
          ${badgeText ? `<span class="shop-badge-top ${shop.featured && !promos.length ? "spotlight" : ""}">${esc(badgeText)}</span>` : ""}
          <button class="save-heart ${isSaved ? "saved" : ""}" type="button" data-save-shop="${esc(shop.id)}" aria-label="Save shop">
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

  function renderStatsAndHero() {
    const shops = approvedShops();
    const promos = activePromos();
    const totalProducts = shops.reduce((n, s) => n + (s.products?.length || 0), 0);

    $("#statShopCount").textContent = shops.length;
    $("#statPromoCount").textContent = promos.length;
    $("#statProductCount").textContent = totalProducts;

    const topPromo = promos.find((c) => c.boosted) || promos[0];
    const dealCard = $("#heroFloatingDeal");
    if (topPromo) {
      dealCard.style.display = "block";
      $("#heroDealTag").textContent = `Featured Deal · ${topPromo.code}`;
      $("#heroDealTitle").textContent = `${topPromo.discount}% Off ${topPromo.product}`;
      $("#heroDealShop").textContent = `${topPromo.shopName} · Tap to view`;
      dealCard.onclick = () => openShopModal(topPromo.shopId, "deals");
    } else {
      dealCard.style.display = "none";
    }
  }

  function renderPromotions() {
    const promos = activePromos();
    const wrap = $("#promotedDealsGrid");
    if (!promos.length) {
      wrap.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><p style="margin:0;">No active promotions right now. Check back soon!</p></div>`;
      return;
    }
    wrap.innerHTML = promos.map((c) => `
      <div class="deal-card">
        <div class="deal-top">
          <span class="deal-off">${c.discount}% OFF</span>
          <span class="deal-technique-pill">${c.boosted ? "Spotlight" : "Local Deal"}</span>
        </div>
        <h4>${esc(c.product)}</h4>
        <div class="deal-shop">${esc(c.shopName)} · ${esc(c.duration)}</div>
        <p class="deal-hook">${esc(c.hook)}</p>
        <div class="deal-code-row">
          <span class="code-chip">${esc(c.code)}</span>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-outline btn-sm" type="button" data-copy-code="${esc(c.code)}">Copy</button>
            <button class="btn btn-dark btn-sm" type="button" data-open-promo-shop="${esc(c.shopId)}">Shop</button>
          </div>
        </div>
      </div>
    `).join("");

    wrap.querySelectorAll("[data-copy-code]").forEach((btn) => {
      btn.addEventListener("click", () => copyText(btn.dataset.copyCode, `Coupon ${btn.dataset.copyCode} copied!`));
    });
    wrap.querySelectorAll("[data-open-promo-shop]").forEach((btn) => {
      btn.addEventListener("click", () => openShopModal(btn.dataset.openPromoShop, "deals"));
    });
  }

  function getFilteredShops() {
    const q = filter.search.trim().toLowerCase();
    const promos = activePromos();
    let list = approvedShops().filter((shop) => {
      if (filter.category !== "all" && shop.category !== filter.category) return false;
      if (filter.openOnly && !shop.openNow) return false;
      if (filter.savedOnly && !(db.savedIds || []).includes(shop.id)) return false;
      if (filter.discountOnly) {
        const hasCamp = promos.some((c) => c.shopId === shop.id);
        if (!hasCamp && !(shop.discountPercent > 0)) return false;
      }
      if (q) {
        const hay = [
          shop.name, shop.category, shop.neighborhood, shop.tagline, shop.discountBadge,
          ...(shop.products || []).map((p) => `${p.name} ${p.desc} ${p.tag}`)
        ].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filter.sort === "rating") list.sort((a, b) => b.rating - a.rating);
    else if (filter.sort === "discount") list.sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0));
    else list.sort((a, b) => Number(b.featured) - Number(a.featured) || b.rating - a.rating);

    return list;
  }

  function renderDiscover() {
    const chipWrap = $("#categoryChips");
    chipWrap.innerHTML = db.categories.map((cat) => `
      <button type="button" class="chip ${filter.category === cat.id ? "active" : ""}" data-cat="${esc(cat.id)}">${esc(cat.label)}</button>
    `).join("");

    chipWrap.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        filter.category = btn.dataset.cat;
        renderDiscover();
      });
    });

    $("#discoverSearch").value = filter.search;
    $("#discoverSort").value = filter.sort;
    $("#filterDiscountBtn").classList.toggle("active", filter.discountOnly);
    $("#filterOpenBtn").classList.toggle("active", filter.openOnly);
    $("#filterSavedBtn").classList.toggle("active", filter.savedOnly);
    $("#layoutMapBtn").classList.toggle("active", filter.layout === "map");
    $("#layoutGridBtn").classList.toggle("active", filter.layout === "grid");

    const split = $("#discoverSplit");
    const mapPanel = $("#discoverMapPanel");
    const grid = $("#discoverShopsGrid");
    if (filter.layout === "map") {
      split.classList.add("with-map");
      mapPanel.style.display = "block";
      grid.className = "grid-2";
    } else {
      split.classList.remove("with-map");
      mapPanel.style.display = "none";
      grid.className = "grid-3";
    }

    const filtered = getFilteredShops();
    $("#discoverResultCount").textContent = `Showing ${filtered.length} local ${filtered.length === 1 ? "shop" : "shops"}`;

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <h3>No matching local shops</h3>
          <p>Try clearing a filter or searching for another product.</p>
          <button class="btn btn-outline" type="button" id="clearFiltersBtn">Reset Filters</button>
        </div>`;
      $("#clearFiltersBtn").addEventListener("click", () => {
        filter.search = "";
        filter.category = "all";
        filter.discountOnly = false;
        filter.openOnly = false;
        filter.savedOnly = false;
        renderDiscover();
      });
    } else {
      grid.innerHTML = filtered.map(shopCardHTML).join("");
      bindShopCards(grid);
    }

    const pinsLayer = $("#mapPinsLayer");
    pinsLayer.innerHTML = filtered.map((s) => `
      <button type="button" class="map-pin" data-pin-shop="${esc(s.id)}" style="left:${s.mapX}%;top:${s.mapY}%;">
        ${ICONS.pin} ${esc(s.name.split(" ")[0])}
      </button>
    `).join("");

    pinsLayer.querySelectorAll(".map-pin").forEach((pin) => {
      pin.addEventListener("click", () => openShopModal(pin.dataset.pinShop));
      pin.addEventListener("mouseenter", () => {
        $$("#discoverShopsGrid .shop-card").forEach((c) => c.classList.toggle("highlighted", c.dataset.shopId === pin.dataset.pinShop));
      });
      pin.addEventListener("mouseleave", () => {
        $$("#discoverShopsGrid .shop-card").forEach((c) => c.classList.remove("highlighted"));
      });
    });
  }

  function renderFeaturedProducts() {
    const items = [];
    approvedShops().forEach((shop) => {
      (shop.products || []).slice(0, 1).forEach((prod) => {
        items.push({ shop, prod });
      });
    });

    const wrap = $("#featuredProductsGrid");
    wrap.innerHTML = items.slice(0, 6).map(({ shop, prod }) => {
      const finalPrice = prod.discountPercent ? prod.price * (1 - prod.discountPercent / 100) : prod.price;
      return `
        <article class="shop-card" style="cursor:default;">
          <div class="shop-media">
            <img src="${esc(shop.image)}" alt="${esc(prod.name)}" loading="lazy" />
            ${prod.discountPercent ? `<span class="shop-badge-top">-${prod.discountPercent}% OFF</span>` : (prod.tag ? `<span class="shop-badge-top spotlight">${esc(prod.tag)}</span>` : "")}
          </div>
          <div class="shop-body">
            <div class="shop-meta">
              <span class="cat-pill">${esc(shop.name)}</span>
              <span class="price-tag">${prod.discountPercent ? `<span class="price-old">${money(prod.price)}</span>` : ""}${money(finalPrice)}</span>
            </div>
            <h3>${esc(prod.name)}</h3>
            <p class="shop-tagline">${esc(prod.desc)}</p>
            <div class="shop-footer">
              <button class="btn btn-outline btn-sm" type="button" data-view-prod-shop="${esc(shop.id)}">View Shop</button>
              <button class="btn btn-primary btn-sm" type="button" data-buy-shop="${esc(shop.id)}" data-buy-prod="${esc(prod.id)}">Order / Inquire</button>
            </div>
          </div>
        </article>
      `;
    }).join("");

    wrap.querySelectorAll("[data-view-prod-shop]").forEach((b) => {
      b.addEventListener("click", () => openShopModal(b.dataset.viewProdShop));
    });
    wrap.querySelectorAll("[data-buy-prod]").forEach((b) => {
      b.addEventListener("click", () => {
        const shop = approvedShops().find((s) => s.id === b.dataset.buyShop);
        const prod = shop?.products.find((p) => p.id === b.dataset.buyProd);
        if (shop && prod) openOrderModal(shop, prod);
      });
    });
  }

  function bindShopCards(container) {
    container.querySelectorAll("[data-save-shop]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        toggleSaved(btn.dataset.saveShop);
      });
    });
    container.querySelectorAll(".shop-card").forEach((card) => {
      card.addEventListener("click", () => openShopModal(card.dataset.shopId));
      card.addEventListener("mouseenter", () => {
        $$(".map-pin").forEach((p) => p.classList.toggle("active", p.dataset.pinShop === card.dataset.shopId));
      });
      card.addEventListener("mouseleave", () => {
        $$(".map-pin").forEach((p) => p.classList.remove("active"));
      });
    });
  }

  function toggleSaved(shopId) {
    db.savedIds = db.savedIds || [];
    if (db.savedIds.includes(shopId)) {
      db.savedIds = db.savedIds.filter((x) => x !== shopId);
      toast("Removed from saved shops");
    } else {
      db.savedIds.push(shopId);
      toast("Saved to your bookmarks!", "success");
    }
    S.save(db);
    syncSavedBadge();
    renderDiscover();
  }

  function openShopModal(shopId, initialTab = "products") {
    const shop = approvedShops().find((s) => s.id === shopId);
    if (!shop) return;
    modalTab = initialTab;
    shop.monthlyViews = (shop.monthlyViews || 0) + 1;
    S.save(db);

    renderShopModal(shop);
    openModal("shopModal");
  }

  function renderShopModal(shop) {
    const promos = activePromos().filter((c) => c.shopId === shop.id);
    const isSaved = (db.savedIds || []).includes(shop.id);

    let bodyHTML = "";
    if (modalTab === "deals") {
      bodyHTML = promos.length
        ? promos.map((c) => `
          <div class="product-row">
            <div>
              <span class="eyebrow amber" style="font-size:0.68rem;">Active Promotion</span>
              <h4 style="margin-top:6px;">${esc(c.headline)}</h4>
              <p style="margin:4px 0 8px;font-size:0.86rem;color:var(--ink-soft);">${esc(c.hook)}</p>
              <span class="code-chip">${esc(c.code)}</span>
              <span style="font-size:0.79rem;color:var(--ink-muted);margin-left:8px;">${c.discount}% off · ${esc(c.duration)}</span>
            </div>
            <button class="btn btn-outline btn-sm" type="button" data-copy-modal="${esc(c.code)}">Copy</button>
          </div>`).join("")
        : `<div class="empty-state" style="padding:26px;"><p style="margin:0;">No active coupon codes for this shop right now.</p></div>`;
    } else if (modalTab === "contact") {
      bodyHTML = `
        <p style="color:var(--ink-soft);margin-top:0;">${esc(shop.story)}</p>
        <div class="checkout-summary">
          <div class="summary-row"><span>Address</span><strong>${esc(shop.address)}, ${esc(shop.neighborhood)}</strong></div>
          <div class="summary-row"><span>Hours</span><strong>${esc(shop.hours)}</strong></div>
          <div class="summary-row"><span>Phone</span><strong>${esc(shop.phone)}</strong></div>
          <div class="summary-row"><span>Email</span><strong>${esc(shop.email)}</strong></div>
        </div>
        <button class="btn btn-primary" type="button" id="copyPhoneBtn">Copy Phone Number</button>
      `;
    } else {
      bodyHTML = (shop.products || []).map((p) => {
        const finalPrice = p.discountPercent ? p.price * (1 - p.discountPercent / 100) : p.price;
        return `
          <div class="product-row">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <strong>${esc(p.name)}</strong>
                ${p.tag ? `<span class="deal-technique-pill">${esc(p.tag)}</span>` : ""}
                ${p.discountPercent ? `<span class="status-pill paid">-${p.discountPercent}%</span>` : ""}
              </div>
              <p style="margin:4px 0 0;font-size:0.85rem;color:var(--ink-soft);">${esc(p.desc)}</p>
            </div>
            <div style="text-align:right;flex-shrink:0;">
              <div class="price-tag" style="margin-bottom:6px;">
                ${p.discountPercent ? `<span class="price-old">${money(p.price)}</span>` : ""}${money(finalPrice)}
              </div>
              <button class="btn btn-primary btn-sm" type="button" data-order-id="${esc(p.id)}">Order / Reserve</button>
            </div>
          </div>`;
      }).join("");
    }

    $("#shopModalContent").innerHTML = `
      <div class="modal-hero">
        <img src="${esc(shop.image)}" alt="${esc(shop.name)}" />
        <div class="modal-hero-scrim">
          <div style="display:flex;gap:8px;margin-bottom:5px;">
            <span class="eyebrow" style="background:rgba(255,255,255,0.22);color:#fff;">${esc(shop.category)}</span>
            ${shop.verified ? `<span class="eyebrow pine" style="background:#2d5a3d;color:#fff;">Verified</span>` : ""}
          </div>
          <h3>${esc(shop.name)}</h3>
          <div style="font-size:0.86rem;opacity:0.92;margin-top:3px;">
            ${esc(shop.neighborhood)} · ${ICONS.star} ${Number(shop.rating).toFixed(1)} (${shop.reviews}) · ${shop.openNow ? "Open now" : "Opens tomorrow"}
          </div>
        </div>
      </div>
      <div class="modal-body">
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:16px;">
          <div style="display:flex;gap:7px;flex-wrap:wrap;">
            <button type="button" class="chip ${modalTab === "products" ? "active" : ""}" data-tab="products">Products (${shop.products.length})</button>
            <button type="button" class="chip ${modalTab === "deals" ? "active" : ""}" data-tab="deals">Promotions (${promos.length})</button>
            <button type="button" class="chip ${modalTab === "contact" ? "active" : ""}" data-tab="contact">Contact &amp; Info</button>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="modalSaveBtn">${isSaved ? ICONS.heartFill : ICONS.heart} ${isSaved ? "Saved" : "Save"}</button>
        </div>
        ${bodyHTML}
      </div>
    `;

    $$("#shopModalContent [data-tab]").forEach((b) => {
      b.addEventListener("click", () => {
        modalTab = b.dataset.tab;
        renderShopModal(shop);
      });
    });
    $("#modalSaveBtn").addEventListener("click", () => {
      toggleSaved(shop.id);
      renderShopModal(shop);
    });
    $$("#shopModalContent [data-order-id]").forEach((b) => {
      b.addEventListener("click", () => {
        const prod = shop.products.find((p) => p.id === b.dataset.orderId);
        if (prod) openOrderModal(shop, prod);
      });
    });
    $$("#shopModalContent [data-copy-modal]").forEach((b) => {
      b.addEventListener("click", () => copyText(b.dataset.copyModal, `Copied ${b.dataset.copyModal}!`));
    });
    const cp = $("#copyPhoneBtn");
    if (cp) cp.addEventListener("click", () => copyText(shop.phone, `Copied ${shop.phone}`));
  }

  // Clean Customer Order Modal — NO internal commission or platform fee shown to customers
  function openOrderModal(shop, product) {
    const promos = activePromos().filter((c) => c.shopId === shop.id);
    const plan = S.getPlan(db, shop.planId);
    const unitPrice = product.discountPercent ? product.price * (1 - product.discountPercent / 100) : product.price;
    let qty = 1;
    let code = promos[0]?.code || "";
    let customerName = "";

    function draw() {
      const subtotal = unitPrice * qty;
      const match = promos.find((c) => c.code.toUpperCase() === code.trim().toUpperCase());
      const savings = match && !product.discountPercent ? subtotal * (match.discount / 100) : 0;
      const total = Math.max(0, subtotal - savings);

      $("#orderModalContent").innerHTML = `
        <span class="eyebrow pine">Guest Checkout · No Login Needed</span>
        <h3 class="font-display" style="font-size:1.5rem;margin-top:8px;">${esc(product.name)}</h3>
        <p style="margin:4px 0 14px;font-size:0.86rem;color:var(--ink-muted);">From <strong>${esc(shop.name)}</strong> · ${esc(shop.address)}</p>
        <div class="form-grid" style="margin-bottom:10px;">
          <div class="field full">
            <label for="custName">Your Name (for pickup)</label>
            <input id="custName" type="text" value="${esc(customerName)}" placeholder="e.g. Alex Cruz" />
          </div>
          <div class="field">
            <label for="custQty">Quantity</label>
            <input id="custQty" type="number" min="1" max="20" value="${qty}" />
          </div>
          <div class="field">
            <label for="custCode">Promo Code (optional)</label>
            <input id="custCode" type="text" value="${esc(code)}" placeholder="Enter coupon code" />
          </div>
        </div>
        <div class="checkout-summary">
          <div class="summary-row"><span>Subtotal (${qty}×)</span><strong>${money(subtotal)}</strong></div>
          ${savings > 0 ? `<div class="summary-row" style="color:var(--pine);"><span>Promo Savings (${esc(match.code)})</span><strong>-${money(savings)}</strong></div>` : ""}
          <div class="summary-row total"><span>Total Due at Pickup</span><strong>${money(total)}</strong></div>
        </div>
        <div style="display:flex;gap:10px;">
          <button class="btn btn-primary btn-lg" id="placeOrderBtn" type="button" style="flex:1;">Reserve Order</button>
          <button class="btn btn-outline btn-lg" type="button" data-close-modal="orderModal">Cancel</button>
        </div>
      `;

      $("#custName").addEventListener("input", (e) => { customerName = e.target.value; });
      $("#custQty").addEventListener("change", (e) => { qty = Math.max(1, parseInt(e.target.value, 10) || 1); draw(); });
      $("#custCode").addEventListener("change", (e) => { code = e.target.value; draw(); });
      $("#placeOrderBtn").addEventListener("click", () => {
        const orderId = "PM-" + (1049 + db.transactions.length);
        // Commission calculated silently on the backend/owner side ONLY
        const commFee = Number((total * plan.commissionRate).toFixed(2));
        db.transactions.unshift({
          id: orderId,
          date: new Date().toISOString().slice(0, 10),
          shopId: shop.id,
          shopName: shop.name,
          customerName: customerName.trim() || "Guest Shopper",
          item: `${product.name}${qty > 1 ? ` ×${qty}` : ""}${match ? ` · ${match.code}` : ""}`,
          type: "order",
          gross: Number(total.toFixed(2)),
          commissionRate: plan.commissionRate,
          commissionFee: commFee,
          serviceFee: 0,
          netPayout: Number((total - commFee).toFixed(2)),
          status: "Paid"
        });
        if (match) match.claims = (match.claims || 0) + 1;
        S.save(db);
        closeModal("orderModal");
        closeModal("shopModal");
        toast(`Order ${orderId} reserved with ${shop.name}!`, "success");
      });
    }

    draw();
    openModal("orderModal");
  }

  function openSavedModal() {
    const saved = approvedShops().filter((s) => (db.savedIds || []).includes(s.id));
    $("#savedModalList").innerHTML = saved.length
      ? saved.map((s) => `
        <div class="product-row">
          <div style="display:flex;align-items:center;gap:12px;">
            <img src="${esc(s.image)}" alt="${esc(s.name)}" style="width:52px;height:40px;object-fit:cover;border-radius:8px;" />
            <div>
              <strong>${esc(s.name)}</strong>
              <div style="font-size:0.79rem;color:var(--ink-muted);">${esc(s.category)} · ${esc(s.neighborhood)}</div>
            </div>
          </div>
          <button class="btn btn-outline btn-sm" type="button" data-open-s="${esc(s.id)}">View</button>
        </div>`).join("")
      : `<div class="empty-state" style="padding:24px;"><p style="margin:0;">Tap the heart icon on any shop to save favorites here.</p></div>`;

    $$("#savedModalList [data-open-s]").forEach((b) => {
      b.addEventListener("click", () => {
        closeModal("savedModal");
        openShopModal(b.dataset.openS);
      });
    });
    openModal("savedModal");
  }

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

  function init() {
    syncPartnerLink();
    syncSavedBadge();
    renderStatsAndHero();
    renderPromotions();
    renderDiscover();
    renderFeaturedProducts();

    $("#mobileMenuBtn").addEventListener("click", () => $("#navLinks").classList.toggle("mobile-open"));
    $("#openSavedBtn").addEventListener("click", openSavedModal);

    $("#heroSearchForm").addEventListener("submit", (e) => {
      e.preventDefault();
      filter.search = $("#heroSearchInput").value.trim();
      renderDiscover();
      $("#discover").scrollIntoView({ behavior: "smooth" });
    });

    $("#discoverSearch").addEventListener("input", (e) => { filter.search = e.target.value; renderDiscover(); });
    $("#discoverSort").addEventListener("change", (e) => { filter.sort = e.target.value; renderDiscover(); });
    $("#filterDiscountBtn").addEventListener("click", () => { filter.discountOnly = !filter.discountOnly; renderDiscover(); });
    $("#filterOpenBtn").addEventListener("click", () => { filter.openOnly = !filter.openOnly; renderDiscover(); });
    $("#filterSavedBtn").addEventListener("click", () => { filter.savedOnly = !filter.savedOnly; renderDiscover(); });
    $("#layoutMapBtn").addEventListener("click", () => { filter.layout = "map"; renderDiscover(); });
    $("#layoutGridBtn").addEventListener("click", () => { filter.layout = "grid"; renderDiscover(); });

    $$("[data-close-modal]").forEach((b) => b.addEventListener("click", () => closeModal(b.dataset.closeModal)));
    $$(".modal-backdrop").forEach((m) => m.addEventListener("click", (e) => { if (e.target === m) closeModal(m.id); }));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") $$(".modal-backdrop.open").forEach((m) => closeModal(m.id));
    });

    $("#newsletterForm").addEventListener("submit", (e) => {
      e.preventDefault();
      e.target.reset();
      toast("Subscribed to weekly local deals!", "success");
    });

    // Live cross-tab sync when Owner or Admin edits data in another tab
    window.addEventListener("storage", () => {
      db = S.load();
      syncSavedBadge();
      renderStatsAndHero();
      renderPromotions();
      renderDiscover();
      renderFeaturedProducts();
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
