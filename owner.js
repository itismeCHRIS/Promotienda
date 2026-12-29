/* =========================================================
   Promotienda — Shop Owner Dashboard (Role Protected)
   Scoped strictly to the logged-in owner's shop & products.
   ========================================================= */

(function () {
  "use strict";

  const S = window.PromotiendaStore;
  const { ICONS, esc, money, toast, copyText } = S;
  const currentUser = S.requireRole("owner");
  if (!currentUser) return;

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  let db = S.load();

  function myShop() {
    return db.shops.find((s) => s.id === currentUser.shopId || s.ownerId === currentUser.id);
  }

  let activeSection = "overview";
  const studio = {
    productId: "",
    customProduct: "",
    techniqueId: db.adTechniques[0].id,
    discount: 20,
    code: "LOCAL20",
    duration: "7 Days",
    boosted: false,
    previewTab: "card"
  };

  let calcBilling = "monthly";

  const SECTIONS = [
    { id: "overview", label: "Overview", icon: ICONS.dashboard },
    { id: "storefront", label: "My Shop & Products", icon: ICONS.store },
    { id: "ad-studio", label: "Ad Studio", icon: ICONS.megaphone },
    { id: "campaigns", label: "My Campaigns", icon: ICONS.tag },
    { id: "ledger", label: "Sales & Payouts", icon: ICONS.wallet },
    { id: "plans", label: "Plan & Fees", icon: ICONS.settings }
  ];

  function renderNav() {
    const shop = myShop();
    const myCampCount = db.campaigns.filter((c) => shop && c.shopId === shop.id && c.status === "Active").length;
    $("#ownerNav").innerHTML = SECTIONS.map((sec) => `
      <button type="button" class="dash-nav-btn ${activeSection === sec.id ? "active" : ""}" data-sec="${sec.id}">
        ${sec.icon}
        <span>${sec.label}</span>
        ${sec.id === "campaigns" && myCampCount ? `<span class="nav-pill-count">${myCampCount}</span>` : ""}
      </button>
    `).join("");

    $$("#ownerNav .dash-nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSection = btn.dataset.sec;
        $("#dashSidebar").classList.remove("open");
        render();
      });
    });
  }

  function statusBanner(shop) {
    if (!shop) return `<div class="alert-box error">No shop linked to this account yet.</div>`;
    if (shop.status === "pending") {
      return `<div class="alert-box warning">Your shop <strong>${esc(shop.name)}</strong> is <strong>pending admin approval</strong>. You can already add products and prepare ads—once an admin approves it, it goes live on the Customer View!</div>`;
    }
    if (shop.status === "suspended") {
      return `<div class="alert-box error">Your shop <strong>${esc(shop.name)}</strong> is currently suspended by an administrator and hidden from the Customer View.</div>`;
    }
    return `<div class="alert-box success"><strong>${esc(shop.name)}</strong> is <strong>Approved &amp; Live</strong> on the public Customer View.</div>`;
  }

  function render() {
    db = S.load();
    const shop = myShop();
    renderNav();

    const meta = SECTIONS.find((s) => s.id === activeSection) || SECTIONS[0];
    $("#ownerTopTitle").textContent = meta.label;
    $("#ownerTopSub").textContent = `${currentUser.name} · ${shop ? shop.name : "No shop"}`;
    $("#ownerRoleChip").textContent = shop ? S.getPlan(db, shop.planId).name : "Shop Owner";

    const container = $("#ownerContent");
    if (!shop) {
      container.innerHTML = `<div class="empty-state"><h3>Shop not found</h3><p>Please contact an administrator.</p></div>`;
      return;
    }

    if (!studio.productId && shop.products[0]) studio.productId = shop.products[0].id;

    if (activeSection === "overview") renderOverview(container, shop);
    else if (activeSection === "storefront") renderStorefront(container, shop);
    else if (activeSection === "ad-studio") renderAdStudio(container, shop);
    else if (activeSection === "campaigns") renderCampaigns(container, shop);
    else if (activeSection === "ledger") renderLedger(container, shop);
    else if (activeSection === "plans") renderPlans(container, shop);
  }

  function renderOverview(el, shop) {
    const plan = S.getPlan(db, shop.planId);
    const campaigns = db.campaigns.filter((c) => c.shopId === shop.id);
    const txns = db.transactions.filter((t) => t.shopId === shop.id);
    const orders = txns.filter((t) => t.type !== "boost");
    const grossSales = orders.reduce((s, t) => s + t.gross, 0);
    const totalFees = txns.reduce((s, t) => s + (t.commissionFee || 0) + (t.serviceFee || 0), 0);
    const netPayout = orders.reduce((s, t) => s + t.netPayout, 0);

    el.innerHTML = `
      ${statusBanner(shop)}
      <div class="kpi-strip">
        <div class="kpi-card">
          <span>Storefront Views</span>
          <strong>${(shop.monthlyViews || 0).toLocaleString()}</strong>
          <small>${shop.products.length} listed items</small>
        </div>
        <div class="kpi-card">
          <span>My Gross Sales</span>
          <strong>${money(grossSales)}</strong>
          <small>${orders.length} customer orders</small>
        </div>
        <div class="kpi-card">
          <span>Commission &amp; Ad Fees</span>
          <strong style="color:var(--brand);">${money(totalFees)}</strong>
          <small>${(plan.commissionRate * 100).toFixed(1)}% rate on ${esc(plan.name)}</small>
        </div>
        <div class="kpi-card">
          <span>My Net Payout</span>
          <strong style="color:var(--pine);">${money(netPayout)}</strong>
          <small>${campaigns.filter((c) => c.status === "Active").length} active promotions</small>
        </div>
      </div>

      <div class="grid-2">
        <div class="panel">
          <h3 class="font-display" style="font-size:1.35rem;margin-bottom:8px;">Quick Actions</h3>
          <p style="margin:0 0 16px;color:var(--ink-soft);font-size:0.9rem;">Promote your products with built-in advertising techniques or keep your storefront fresh.</p>
          <div style="display:grid;gap:10px;">
            <button class="btn btn-primary btn-block" type="button" data-go="ad-studio">Launch an Ad Technique in Ad Studio</button>
            <button class="btn btn-outline btn-block" type="button" data-go="storefront">Edit Shop Info &amp; Add Products</button>
            <button class="btn btn-outline btn-block" type="button" data-go="ledger">View Sales &amp; Commission Ledger</button>
          </div>
        </div>

        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <h3 class="font-display" style="font-size:1.35rem;">Recent Orders</h3>
            <button class="btn btn-ghost btn-sm" type="button" data-go="ledger">See all →</button>
          </div>
          ${orders.slice(0, 3).map((t) => `
            <div class="product-row">
              <div>
                <strong>${esc(t.item)}</strong>
                <div style="font-size:0.79rem;color:var(--ink-muted);">${esc(t.customerName || "Customer")} · ${esc(t.date)}</div>
              </div>
              <div style="text-align:right;">
                <strong style="color:var(--pine);">${money(t.netPayout)}</strong>
                <div style="font-size:0.75rem;color:var(--ink-muted);">net (${money(t.commissionFee)} fee)</div>
              </div>
            </div>
          `).join("") || `<p style="color:var(--ink-muted);font-size:0.9rem;">No customer orders yet. Promote your first product in Ad Studio!</p>`}
        </div>
      </div>
    `;

    el.querySelectorAll("[data-go]").forEach((b) => {
      b.addEventListener("click", () => { activeSection = b.dataset.go; render(); });
    });
  }

  function renderStorefront(el, shop) {
    el.innerHTML = `
      ${statusBanner(shop)}
      <div class="grid-2" style="align-items:start;margin-bottom:22px;">
        <div class="panel">
          <h3 class="font-display" style="font-size:1.35rem;margin-bottom:14px;">Edit Shop Details</h3>
          <form id="editShopForm" class="form-grid">
            <div class="field full">
              <label for="esName">Business Name</label>
              <input id="esName" required value="${esc(shop.name)}" />
            </div>
            <div class="field">
              <label for="esCategory">Category</label>
              <select id="esCategory">
                ${db.categories.filter((c) => c.id !== "all").map((c) => `<option value="${esc(c.id)}" ${shop.category === c.id ? "selected" : ""}>${esc(c.label)}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label for="esNeighborhood">Neighborhood</label>
              <input id="esNeighborhood" required value="${esc(shop.neighborhood)}" />
            </div>
            <div class="field">
              <label for="esAddress">Address</label>
              <input id="esAddress" required value="${esc(shop.address)}" />
            </div>
            <div class="field">
              <label for="esPhone">Phone</label>
              <input id="esPhone" required value="${esc(shop.phone)}" />
            </div>
            <div class="field">
              <label for="esHours">Opening Hours</label>
              <input id="esHours" required value="${esc(shop.hours)}" />
            </div>
            <div class="field">
              <label for="esOpen">Store Status</label>
              <select id="esOpen">
                <option value="true" ${shop.openNow ? "selected" : ""}>Open Now</option>
                <option value="false" ${!shop.openNow ? "selected" : ""}>Closed / Opens Tomorrow</option>
              </select>
            </div>
            <div class="field full">
              <label for="esTagline">Short Tagline</label>
              <input id="esTagline" required value="${esc(shop.tagline)}" />
            </div>
            <div class="field full">
              <button class="btn btn-primary" type="submit">Save Shop Profile</button>
            </div>
          </form>
        </div>

        <div class="panel">
          <h3 class="font-display" style="font-size:1.35rem;margin-bottom:14px;">Add New Product or Service</h3>
          <form id="addProdForm" class="form-grid">
            <div class="field full">
              <label for="npName">Product / Service Name</label>
              <input id="npName" required placeholder="e.g. Weekend Pastry Bundle" />
            </div>
            <div class="field">
              <label for="npPrice">Price ($)</label>
              <input id="npPrice" type="number" step="0.01" min="1" required value="18.00" />
            </div>
            <div class="field">
              <label for="npDiscount">Discount % (optional)</label>
              <input id="npDiscount" type="number" min="0" max="70" value="0" />
            </div>
            <div class="field full">
              <label for="npTag">Badge Tag (e.g. Bestseller, New)</label>
              <input id="npTag" placeholder="Featured" />
            </div>
            <div class="field full">
              <label for="npDesc">Description</label>
              <textarea id="npDesc" rows="2" required placeholder="Describe why neighbors will love this..."></textarea>
            </div>
            <div class="field full">
              <button class="btn btn-pine" type="submit">+ Add Product to Shop</button>
            </div>
          </form>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Product / Service</th><th>Tag</th><th>Price</th><th>Discount</th><th>Actions</th></tr>
          </thead>
          <tbody>
            ${shop.products.map((p) => `
              <tr>
                <td><strong>${esc(p.name)}</strong><div style="font-size:0.78rem;color:var(--ink-muted);">${esc(p.desc)}</div></td>
                <td><span class="deal-technique-pill">${esc(p.tag || "Item")}</span></td>
                <td><strong>${money(p.price)}</strong></td>
                <td>${p.discountPercent ? `<span class="status-pill paid">${p.discountPercent}% OFF</span>` : "—"}</td>
                <td style="white-space:nowrap;">
                  <button class="btn btn-outline btn-sm" type="button" data-promote-prod="${esc(p.id)}">Promote</button>
                  <button class="btn btn-ghost btn-sm" style="color:var(--danger);" type="button" data-del-prod="${esc(p.id)}">Delete</button>
                </td>
              </tr>
            `).join("") || `<tr><td colspan="5" style="text-align:center;color:var(--ink-muted);padding:24px;">No products yet. Add your first item above!</td></tr>`}
          </tbody>
        </table>
      </div>
    `;

    $("#editShopForm").addEventListener("submit", (e) => {
      e.preventDefault();
      shop.name = $("#esName").value.trim();
      shop.category = $("#esCategory").value;
      shop.neighborhood = $("#esNeighborhood").value.trim();
      shop.address = $("#esAddress").value.trim();
      shop.phone = $("#esPhone").value.trim();
      shop.hours = $("#esHours").value.trim();
      shop.openNow = $("#esOpen").value === "true";
      shop.tagline = $("#esTagline").value.trim();
      S.save(db);
      toast("Shop profile updated!", "success");
      render();
    });

    $("#addProdForm").addEventListener("submit", (e) => {
      e.preventDefault();
      shop.products.unshift({
        id: "prod-" + Date.now(),
        name: $("#npName").value.trim(),
        price: Number($("#npPrice").value) || 10,
        discountPercent: Math.min(70, Math.max(0, Number($("#npDiscount").value) || 0)),
        tag: $("#npTag").value.trim() || "New",
        desc: $("#npDesc").value.trim()
      });
      S.save(db);
      toast("Product added to your storefront!", "success");
      render();
    });

    el.querySelectorAll("[data-promote-prod]").forEach((b) => {
      b.addEventListener("click", () => {
        studio.productId = b.dataset.promoteProd;
        studio.customProduct = "";
        activeSection = "ad-studio";
        render();
      });
    });

    el.querySelectorAll("[data-del-prod]").forEach((b) => {
      b.addEventListener("click", () => {
        shop.products = shop.products.filter((p) => p.id !== b.dataset.delProd);
        S.save(db);
        toast("Product removed");
        render();
      });
    });
  }

  function buildAd(shop) {
    const prod = shop.products.find((p) => p.id === studio.productId) || shop.products[0];
    const productName = studio.customProduct.trim() || prod?.name || "Featured Local Pick";
    const tech = S.getTechnique(db, studio.techniqueId);
    const discount = Math.min(70, Math.max(5, Number(studio.discount) || 15));
    const code = (studio.code || "LOCAL15").trim().toUpperCase();
    const fill = (tpl) => tpl
      .replaceAll("{discount}", discount)
      .replaceAll("{product}", productName)
      .replaceAll("{shop}", shop.name)
      .replaceAll("{duration}", studio.duration)
      .replaceAll("{code}", code);
    const headline = fill(tech.headlineTemplate);
    const hook = fill(tech.hookTemplate);
    const cta = fill(tech.ctaTemplate);
    const plan = S.getPlan(db, shop.planId);
    const estReach = Math.round((studio.boosted ? 2100 : 880) * tech.reachMultiplier);
    const estClaims = Math.round(estReach * 0.042 * tech.conversionLift);
    const upfrontFee = studio.boosted ? plan.adBoostFee : 0;
    const tagSlug = shop.category.toLowerCase().replace(/[^a-z0-9]+/g, "");
    const caption = `${headline}\n\n${hook}\n\n📍 ${shop.address}, ${shop.neighborhood}\n🕒 ${shop.hours}\n🏷️ Promo code: ${code}\n\n#ShopLocal #${tagSlug} #Promotienda`;
    return { productName, tech, discount, code, headline, hook, cta, plan, estReach, estClaims, upfrontFee, caption };
  }

  function renderAdStudio(el, shop) {
    const plan = S.getPlan(db, shop.planId);
    el.innerHTML = `
      <div class="studio-layout">
        <div class="panel">
          <div class="step-label"><span class="step-num">1</span> Select Product to Promote</div>
          <div class="form-grid">
            <div class="field full">
              <label for="stProd">From ${esc(shop.name)}</label>
              <select id="stProd">
                ${shop.products.map((p) => `<option value="${esc(p.id)}" ${studio.productId === p.id ? "selected" : ""}>${esc(p.name)} (${money(p.price)})</option>`).join("")}
              </select>
            </div>
            <div class="field full">
              <label for="stCustom">Or Custom Bundle / Offer Title</label>
              <input id="stCustom" value="${esc(studio.customProduct)}" placeholder="Optional override" />
            </div>
          </div>

          <div class="step-label"><span class="step-num">2</span> Choose Advertising Technique</div>
          <div class="technique-picker">
            ${db.adTechniques.map((t) => `
              <button type="button" class="tech-option ${studio.techniqueId === t.id ? "active" : ""}" data-tech="${esc(t.id)}">
                <strong>${esc(t.name)}</strong>
                <span>${esc(t.shortTag)} · ${t.defaultDiscount}% suggested</span>
              </button>
            `).join("")}
          </div>

          <div class="step-label"><span class="step-num">3</span> Offer Details</div>
          <div class="form-grid">
            <div class="field">
              <label for="stDisc">Discount (%)</label>
              <input id="stDisc" type="number" min="5" max="70" value="${studio.discount}" />
            </div>
            <div class="field">
              <label for="stCode">Coupon Code</label>
              <input id="stCode" maxlength="18" value="${esc(studio.code)}" />
            </div>
            <div class="field full">
              <label for="stDur">Duration</label>
              <select id="stDur">
                ${["48 Hours", "This Weekend", "7 Days", "14 Days", "30 Days"].map((d) => `<option ${studio.duration === d ? "selected" : ""}>${d}</option>`).join("")}
              </select>
            </div>
          </div>

          <div class="step-label"><span class="step-num">4</span> Visibility &amp; Service Fee</div>
          <div style="display:grid;gap:10px;">
            <div class="boost-card ${!studio.boosted ? "active" : ""}" id="orgCard" role="button" tabindex="0">
              <div><strong>Organic Listing</strong><span>Included free inside Customer View search &amp; shop page.</span></div>
              <strong style="color:var(--pine);">$0.00</strong>
            </div>
            <div class="boost-card ${studio.boosted ? "active" : ""}" id="paidCard" role="button" tabindex="0">
              <div><strong>Local Spotlight Boost (7 days)</strong><span>Pinned to top Customer View promotions (~2.2× reach).</span></div>
              <strong style="color:var(--brand);">${money(plan.adBoostFee)} fee</strong>
            </div>
          </div>

          <div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-lg" id="pubBtn" type="button" style="flex:1;">Publish Campaign</button>
            <button class="btn btn-outline btn-lg" id="cpCapBtn" type="button">Copy Caption</button>
          </div>
        </div>

        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <strong>Live Preview</strong>
            <span class="eyebrow pine" style="font-size:0.68rem;">Instant Sync</span>
          </div>
          <div class="preview-tabs">
            <button type="button" data-pt="card" class="${studio.previewTab === "card" ? "active" : ""}">Directory Ad</button>
            <button type="button" data-pt="flyer" class="${studio.previewTab === "flyer" ? "active" : ""}">Printable Flyer</button>
            <button type="button" data-pt="social" class="${studio.previewTab === "social" ? "active" : ""}">Social Caption</button>
          </div>
          <div id="adPrevArea"></div>
          <div class="estimate-box" id="adEstArea"></div>
        </div>
      </div>
    `;

    function drawPreview() {
      const ad = buildAd(shop);
      const area = $("#adPrevArea");
      if (studio.previewTab === "flyer") {
        area.innerHTML = `<div class="flyer-preview"><div class="flyer-border-inner">
          <div class="flyer-kicker">${esc(ad.tech.name)} · ${esc(shop.neighborhood)}</div>
          <h3 class="font-display" style="font-size:1.35rem;margin-top:8px;">${esc(shop.name)}</h3>
          <div class="flyer-big-discount">${ad.discount}% OFF</div>
          <div style="font-weight:700;margin-bottom:8px;">${esc(ad.productName)}</div>
          <p style="font-size:0.84rem;color:var(--ink-soft);margin:0 auto 12px;">${esc(ad.hook)}</p>
          <span class="code-chip" style="font-size:0.9rem;padding:6px 14px;">CODE: ${esc(ad.code)}</span>
          <div style="font-size:0.76rem;color:var(--ink-muted);margin-top:12px;">${esc(shop.address)} · Valid ${esc(studio.duration)}</div>
        </div></div>`;
      } else if (studio.previewTab === "social") {
        area.innerHTML = `<div class="caption-preview">${esc(ad.caption)}</div>`;
      } else {
        area.innerHTML = `<div class="ad-preview-card">
          <div class="ad-preview-banner">
            <img src="${esc(shop.image)}" alt="${esc(shop.name)}" />
            <div class="ad-preview-overlay">
              <div class="ad-badge-row">
                <span class="ad-discount-stamp">${ad.discount}% OFF</span>
                <span class="ad-tech-stamp">${esc(ad.tech.shortTag)} · ${esc(studio.duration)}</span>
              </div>
              <div style="font-size:0.78rem;opacity:0.92;">${esc(shop.name)}</div>
            </div>
          </div>
          <div class="ad-preview-body">
            <h4>${esc(ad.headline)}</h4>
            <p>${esc(ad.hook)}</p>
            <div style="display:flex;justify-content:space-between;align-items:center;padding-top:10px;border-top:1px solid var(--border);">
              <span class="code-chip">${esc(ad.code)}</span>
              <span class="btn btn-primary btn-sm" style="pointer-events:none;">${esc(ad.cta)}</span>
            </div>
          </div>
        </div>`;
      }

      $("#adEstArea").innerHTML = `
        <div class="estimate-grid">
          <div><strong>${ad.estReach.toLocaleString()}</strong><span>Est. Views</span></div>
          <div><strong>${ad.estClaims.toLocaleString()}</strong><span>Proj. Claims</span></div>
          <div><strong>${(ad.plan.commissionRate * 100).toFixed(1)}%</strong><span>Commission</span></div>
        </div>
        <div class="fee-note-line"><span>Upfront Boost Service Fee</span><strong>${studio.boosted ? money(ad.upfrontFee) : "$0.00 (Organic)"}</strong></div>
      `;
    }

    drawPreview();

    $("#stProd").addEventListener("change", (e) => { studio.productId = e.target.value; drawPreview(); });
    $("#stCustom").addEventListener("input", (e) => { studio.customProduct = e.target.value; drawPreview(); });
    $("#stDisc").addEventListener("input", (e) => { studio.discount = e.target.value; drawPreview(); });
    $("#stCode").addEventListener("input", (e) => { studio.code = e.target.value.toUpperCase(); drawPreview(); });
    $("#stDur").addEventListener("change", (e) => { studio.duration = e.target.value; drawPreview(); });
    el.querySelectorAll("[data-tech]").forEach((b) => b.addEventListener("click", () => {
      studio.techniqueId = b.dataset.tech;
      studio.discount = S.getTechnique(db, b.dataset.tech).defaultDiscount;
      render();
    }));
    $("#orgCard").addEventListener("click", () => { studio.boosted = false; render(); });
    $("#paidCard").addEventListener("click", () => { studio.boosted = true; render(); });
    el.querySelectorAll("[data-pt]").forEach((b) => b.addEventListener("click", () => {
      studio.previewTab = b.dataset.pt;
      el.querySelectorAll("[data-pt]").forEach((x) => x.classList.toggle("active", x === b));
      drawPreview();
    }));
    $("#cpCapBtn").addEventListener("click", () => copyText(buildAd(shop).caption, "Social caption copied!"));
    $("#pubBtn").addEventListener("click", () => {
      const ad = buildAd(shop);
      const today = new Date().toISOString().slice(0, 10);
      db.campaigns.unshift({
        id: "cmp-" + Date.now(),
        ownerId: currentUser.id,
        shopId: shop.id,
        shopName: shop.name,
        product: ad.productName,
        techniqueId: ad.tech.id,
        techniqueName: ad.tech.name,
        discount: ad.discount,
        code: ad.code,
        duration: studio.duration,
        headline: ad.headline,
        hook: ad.hook,
        boosted: studio.boosted,
        serviceFee: ad.upfrontFee,
        feeNote: studio.boosted ? `Boost fee (${money(ad.upfrontFee)})` : "Organic ($0)",
        estimatedReach: ad.estReach,
        views: 10,
        claims: 0,
        status: "Active",
        createdAt: today
      });
      shop.discountBadge = `${ad.discount}% OFF ${ad.productName}`;
      shop.discountPercent = Math.max(shop.discountPercent || 0, ad.discount);

      if (studio.boosted && ad.upfrontFee > 0) {
        db.transactions.unshift({
          id: "PM-" + (1049 + db.transactions.length),
          date: today,
          shopId: shop.id,
          shopName: shop.name,
          customerName: "Owner Ad Boost",
          item: `Local Spotlight Boost (${ad.code})`,
          type: "boost",
          gross: ad.upfrontFee,
          commissionRate: 0,
          commissionFee: 0,
          serviceFee: ad.upfrontFee,
          netPayout: 0,
          status: "Platform Fee"
        });
      }
      S.save(db);
      toast(`Campaign ${ad.code} published!`, "success");
      activeSection = "campaigns";
      render();
    });
  }

  function renderCampaigns(el, shop) {
    const camps = db.campaigns.filter((c) => c.shopId === shop.id);
    el.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Product &amp; Technique</th><th>Code</th><th>Views / Claims</th><th>Fee</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${camps.map((c) => `
              <tr>
                <td><strong>${esc(c.product)}</strong><div style="font-size:0.78rem;color:var(--ink-muted);">${esc(c.techniqueName)} · ${c.discount}% off (${esc(c.duration)})</div></td>
                <td><span class="code-chip">${esc(c.code)}</span></td>
                <td>${(c.views || 0).toLocaleString()} / <strong>${(c.claims || 0).toLocaleString()}</strong></td>
                <td>${esc(c.feeNote || "Organic ($0)")}</td>
                <td><span class="status-pill ${c.status.toLowerCase()}">${esc(c.status)}</span></td>
                <td style="white-space:nowrap;">
                  <button class="btn btn-outline btn-sm" type="button" data-tog="${esc(c.id)}">${c.status === "Active" ? "Pause" : "Resume"}</button>
                  <button class="btn btn-ghost btn-sm" style="color:var(--danger);" type="button" data-del="${esc(c.id)}">Delete</button>
                </td>
              </tr>
            `).join("") || `<tr><td colspan="6" style="text-align:center;color:var(--ink-muted);padding:26px;">No campaigns yet. Launch your first promo in Ad Studio!</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
    el.querySelectorAll("[data-tog]").forEach((b) => b.addEventListener("click", () => {
      const c = db.campaigns.find((x) => x.id === b.dataset.tog);
      if (c) { c.status = c.status === "Active" ? "Paused" : "Active"; S.save(db); render(); }
    }));
    el.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => {
      db.campaigns = db.campaigns.filter((x) => x.id !== b.dataset.del);
      S.save(db);
      toast("Campaign deleted");
      render();
    }));
  }

  function renderLedger(el, shop) {
    const txns = db.transactions.filter((t) => t.shopId === shop.id);
    el.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Ref</th><th>Date</th><th>Customer</th><th>Description</th><th>Gross</th><th>Fee / Commission</th><th>My Net</th><th>Status</th></tr></thead>
          <tbody>
            ${txns.map((t) => {
              const fee = (t.commissionFee || 0) + (t.serviceFee || 0);
              const cls = t.status === "Paid" ? "paid" : t.status === "Pending" ? "pending" : "fee";
              return `<tr>
                <td><strong>${esc(t.id)}</strong></td>
                <td>${esc(t.date)}</td>
                <td>${esc(t.customerName || "—")}</td>
                <td>${esc(t.item)}</td>
                <td>${money(t.gross)}</td>
                <td style="color:var(--brand);font-weight:600;">${money(fee)}${t.commissionRate ? ` (${(t.commissionRate * 100).toFixed(1)}%)` : ""}</td>
                <td style="color:var(--pine);font-weight:700;">${money(t.netPayout)}</td>
                <td><span class="status-pill ${cls}">${esc(t.status)}</span></td>
              </tr>`;
            }).join("") || `<tr><td colspan="8" style="text-align:center;color:var(--ink-muted);padding:26px;">No orders or fees logged yet.</td></tr>`}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderPlans(el, shop) {
    const isAnn = calcBilling === "annual";
    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
        <p style="margin:0;color:var(--ink-soft);">Rates shown reflect live Admin-configured platform fees &amp; commissions.</p>
        <div class="toggle-pills">
          <button type="button" id="billM" class="${!isAnn ? "active" : ""}">Monthly</button>
          <button type="button" id="billA" class="${isAnn ? "active" : ""}">Annual (Save)</button>
        </div>
      </div>

      <div class="plan-grid">
        ${db.plans.map((p) => {
          const isCur = shop.planId === p.id;
          const price = isAnn ? p.annualPrice : p.monthlyPrice;
          return `
            <div class="plan-card ${isCur ? "current" : ""}">
              <span class="role-chip ${isCur ? "" : "owner"}" style="align-self:flex-start;">${isCur ? "Current Plan" : esc(p.badge)}</span>
              <h3>${esc(p.name)}</h3>
              <div class="plan-price"><strong>$${price}</strong><span style="color:var(--ink-muted);font-size:0.85rem;">/mo</span></div>
              <span class="plan-commission-pill">${(p.commissionRate * 100).toFixed(1)}% sales commission · ${money(p.adBoostFee)} boost</span>
              <ul class="plan-features">${p.features.map((f) => `<li>${ICONS.check}<span>${esc(f)}</span></li>`).join("")}</ul>
              <button class="btn ${isCur ? "btn-outline" : "btn-pine"} btn-block" type="button" ${isCur ? "disabled" : ""} data-switch-plan="${esc(p.id)}">${isCur ? "Active Plan" : `Switch to ${esc(p.name)}`}</button>
            </div>`;
        }).join("")}
      </div>

      <div class="calc-layout">
        <div class="panel">
          <h3 class="font-display" style="font-size:1.3rem;margin-bottom:14px;">Profit &amp; Commission Calculator</h3>
          <div class="slider-group">
            <div class="slider-head"><label for="cAov">Average Order Value</label><strong id="cAovV">$30</strong></div>
            <input type="range" id="cAov" min="8" max="200" step="2" value="30" />
          </div>
          <div class="slider-group">
            <div class="slider-head"><label for="cOrd">Monthly Orders</label><strong id="cOrdV">60 orders</strong></div>
            <input type="range" id="cOrd" min="5" max="300" step="5" value="60" />
          </div>
          <div class="slider-group">
            <div class="slider-head"><label for="cBst">Ad Boosts / month</label><strong id="cBstV">2 boosts</strong></div>
            <input type="range" id="cBst" min="0" max="10" step="1" value="2" />
          </div>
        </div>
        <div class="calc-results" id="calcOut"></div>
      </div>
    `;

    $("#billM").addEventListener("click", () => { calcBilling = "monthly"; render(); });
    $("#billA").addEventListener("click", () => { calcBilling = "annual"; render(); });
    el.querySelectorAll("[data-switch-plan]").forEach((b) => b.addEventListener("click", () => {
      shop.planId = b.dataset.switchPlan;
      S.save(db);
      toast(`Switched to ${S.getPlan(db, shop.planId).name}!`, "success");
      render();
    }));

    function drawCalc() {
      const aov = Number($("#cAov").value);
      const ord = Number($("#cOrd").value);
      const bst = Number($("#cBst").value);
      $("#cAovV").textContent = `$${aov}`;
      $("#cOrdV").textContent = `${ord} orders`;
      $("#cBstV").textContent = `${bst} boosts`;
      const gross = aov * ord;
      const rows = db.plans.map((p) => {
        const sub = isAnn ? p.annualPrice : p.monthlyPrice;
        const boostFee = Math.max(0, bst - p.monthlyBoostCredits) * p.adBoostFee;
        const comm = gross * p.commissionRate;
        const net = Math.max(0, gross - sub - boostFee - comm);
        return { p, sub, boostFee, comm, net };
      });
      const cur = rows.find((r) => r.p.id === shop.planId) || rows[0];
      const best = Math.max(...rows.map((r) => r.net));
      $("#calcOut").innerHTML = `
        <span class="eyebrow pine" style="background:rgba(167,227,189,0.16);color:#a7e3bd;">${esc(cur.p.name)} Breakdown</span>
        <div class="calc-kpis">
          <div class="calc-kpi"><span>Gross Sales</span><strong>${money(gross)}</strong></div>
          <div class="calc-kpi highlight"><span>Your Net Take-Home</span><strong>${money(cur.net)}</strong></div>
          <div class="calc-kpi"><span>Commission (${(cur.p.commissionRate * 100).toFixed(1)}%)</span><strong>${money(cur.comm)}</strong></div>
          <div class="calc-kpi"><span>Plan + Extra Boosts</span><strong>${money(cur.sub + cur.boostFee)}</strong></div>
        </div>
        ${rows.map((r) => {
          const pct = gross > 0 ? Math.min(100, (r.net / gross) * 100) : 0;
          const isBest = Math.abs(r.net - best) < 0.01;
          return `<div class="bar-row"><span>${esc(r.p.name)}</span><div class="bar-track"><div class="bar-fill ${isBest ? "best" : ""}" style="width:${pct.toFixed(1)}%"></div></div><strong style="text-align:right;">${money(r.net)}</strong></div>`;
        }).join("")}
      `;
    }
    drawCalc();
    ["cAov", "cOrd", "cBst"].forEach((id) => $("#" + id).addEventListener("input", drawCalc));
  }

  $("#ownerLogoutBtn").addEventListener("click", () => {
    S.logout();
    window.location.href = "./index.html";
  });
  $("#quickNewAdBtn").addEventListener("click", () => {
    activeSection = "ad-studio";
    render();
  });
  $("#dashMenuBtn").addEventListener("click", () => $("#dashSidebar").classList.toggle("open"));

  if (new URLSearchParams(window.location.search).get("welcome") === "1") {
    toast("Welcome! Your shop was submitted for Admin review.", "success");
  }

  render();
})();
