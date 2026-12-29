/* =========================================================
   Promotienda — Platform Admin Console (Role Protected)
   Approve shops, moderate ads, manage users & fee rates.
   ========================================================= */

(function () {
  "use strict";

  const S = window.PromotiendaStore;
  const { ICONS, esc, money, toast } = S;
  const currentUser = S.requireRole("admin");
  if (!currentUser) return;

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  let db = S.load();
  let activeSection = "overview";
  let ledgerFilter = "all";

  const SECTIONS = [
    { id: "overview", label: "Platform Overview", icon: ICONS.dashboard },
    { id: "shops", label: "Shops & Approvals", icon: ICONS.store },
    { id: "campaigns", label: "Ad Moderation", icon: ICONS.megaphone },
    { id: "users", label: "Users & Owners", icon: ICONS.users },
    { id: "revenue", label: "Revenue & Ledger", icon: ICONS.wallet },
    { id: "fees", label: "Fee & Plan Settings", icon: ICONS.settings }
  ];

  function renderNav() {
    const pendingShops = db.shops.filter((s) => s.status === "pending").length;
    $("#adminNav").innerHTML = SECTIONS.map((sec) => `
      <button type="button" class="dash-nav-btn ${activeSection === sec.id ? "active" : ""}" data-sec="${sec.id}">
        ${sec.icon}
        <span>${sec.label}</span>
        ${sec.id === "shops" && pendingShops ? `<span class="nav-pill-count" style="background:#c84b31;">${pendingShops}</span>` : ""}
      </button>
    `).join("");

    $$("#adminNav .dash-nav-btn").forEach((b) => b.addEventListener("click", () => {
      activeSection = b.dataset.sec;
      $("#dashSidebar").classList.remove("open");
      render();
    }));
  }

  function render() {
    db = S.load();
    renderNav();
    const meta = SECTIONS.find((s) => s.id === activeSection) || SECTIONS[0];
    $("#adminTopTitle").textContent = meta.label;
    $("#adminTopSub").textContent = `${currentUser.name} (${currentUser.email})`;

    const el = $("#adminContent");
    if (activeSection === "overview") renderOverview(el);
    else if (activeSection === "shops") renderShops(el);
    else if (activeSection === "campaigns") renderCampaigns(el);
    else if (activeSection === "users") renderUsers(el);
    else if (activeSection === "revenue") renderRevenue(el);
    else if (activeSection === "fees") renderFees(el);
  }

  function renderOverview(el) {
    const pendingCount = db.shops.filter((s) => s.status === "pending").length;
    const approvedCount = db.shops.filter((s) => s.status === "approved").length;
    const activeAds = db.campaigns.filter((c) => c.status === "Active").length;
    const ownersCount = db.users.filter((u) => u.role === "owner").length;
    const gmv = db.transactions.filter((t) => t.type !== "boost").reduce((s, t) => s + t.gross, 0);
    const commRev = db.transactions.reduce((s, t) => s + (t.commissionFee || 0), 0);
    const boostRev = db.transactions.reduce((s, t) => s + (t.serviceFee || 0), 0);

    // Category distribution
    const catCounts = {};
    db.shops.forEach((s) => { catCounts[s.category] = (catCounts[s.category] || 0) + 1; });
    const maxCat = Math.max(1, ...Object.values(catCounts));

    el.innerHTML = `
      ${pendingCount ? `<div class="alert-box warning" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;"><span><strong>${pendingCount}</strong> newly registered ${pendingCount === 1 ? "shop is" : "shops are"} waiting for approval before appearing on Customer View.</span><button type="button" class="btn btn-dark btn-sm" id="jumpPendingBtn">Review Now</button></div>` : ""}

      <div class="kpi-strip">
        <div class="kpi-card">
          <span>Platform Gross Sales</span>
          <strong>${money(gmv)}</strong>
          <small>${approvedCount} live · ${pendingCount} pending shops</small>
        </div>
        <div class="kpi-card">
          <span>Commission Earned</span>
          <strong style="color:var(--admin-accent);">${money(commRev)}</strong>
          <small>From completed customer orders</small>
        </div>
        <div class="kpi-card">
          <span>Ad Boost Service Fees</span>
          <strong style="color:var(--brand);">${money(boostRev)}</strong>
          <small>${activeAds} active ad campaigns</small>
        </div>
        <div class="kpi-card">
          <span>Registered Owners</span>
          <strong>${ownersCount}</strong>
          <small>Total platform revenue: ${money(commRev + boostRev)}</small>
        </div>
      </div>

      <div class="grid-2">
        <div class="panel">
          <h3 class="font-display" style="font-size:1.3rem;margin-bottom:14px;">Shops by Category</h3>
          ${Object.entries(catCounts).map(([cat, count]) => `
            <div class="bar-row" style="grid-template-columns:150px 1fr 36px;">
              <span>${esc(cat)}</span>
              <div class="bar-track light"><div class="bar-fill admin" style="width:${((count / maxCat) * 100).toFixed(0)}%"></div></div>
              <strong style="text-align:right;">${count}</strong>
            </div>
          `).join("")}
        </div>

        <div class="panel">
          <h3 class="font-display" style="font-size:1.3rem;margin-bottom:14px;">Revenue Mix</h3>
          ${(() => {
            const total = Math.max(0.01, commRev + boostRev);
            const cPct = (commRev / total) * 100;
            const bPct = (boostRev / total) * 100;
            return `
              <div class="bar-row" style="grid-template-columns:150px 1fr 80px;">
                <span>Order Commissions</span>
                <div class="bar-track light"><div class="bar-fill admin" style="width:${cPct.toFixed(0)}%"></div></div>
                <strong style="text-align:right;">${money(commRev)}</strong>
              </div>
              <div class="bar-row" style="grid-template-columns:150px 1fr 80px;">
                <span>Ad Boost Fees</span>
                <div class="bar-track light"><div class="bar-fill brand" style="width:${bPct.toFixed(0)}%"></div></div>
                <strong style="text-align:right;">${money(boostRev)}</strong>
              </div>
              <div class="checkout-summary" style="margin-top:18px;">
                <div class="summary-row total"><span>Total Platform Revenue</span><strong>${money(commRev + boostRev)}</strong></div>
              </div>
            `;
          })()}
        </div>
      </div>
    `;

    $("#jumpPendingBtn")?.addEventListener("click", () => { activeSection = "shops"; render(); });
  }

  function renderShops(el) {
    el.innerHTML = `
      <p style="margin:0 0 16px;color:var(--ink-soft);">Only <strong>Approved</strong> shops appear on the public Customer View (<code>index.html</code>).</p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Shop</th><th>Owner</th><th>Plan</th><th>Status</th><th>Badges</th><th>Actions</th></tr></thead>
          <tbody>
            ${db.shops.map((s) => {
              const plan = S.getPlan(db, s.planId);
              return `<tr>
                <td><strong>${esc(s.name)}</strong><div style="font-size:0.78rem;color:var(--ink-muted);">${esc(s.category)} · ${esc(s.neighborhood)}</div></td>
                <td>${esc(s.owner)}<div style="font-size:0.76rem;color:var(--ink-muted);">${esc(s.email)}</div></td>
                <td>${esc(plan.name)} (${(plan.commissionRate * 100).toFixed(1)}%)</td>
                <td><span class="status-pill ${esc(s.status)}">${esc(s.status.toUpperCase())}</span></td>
                <td style="font-size:0.78rem;">
                  ${s.featured ? `<span class="status-pill fee">Featured</span>` : ""}
                  ${s.verified ? `<span class="status-pill approved">Verified</span>` : ""}
                </td>
                <td style="white-space:nowrap;">
                  ${s.status !== "approved" ? `<button class="btn btn-pine btn-sm" type="button" data-approve="${esc(s.id)}">Approve</button>` : `<button class="btn btn-outline btn-sm" type="button" data-suspend="${esc(s.id)}">Suspend</button>`}
                  <button class="btn btn-outline btn-sm" type="button" data-feature="${esc(s.id)}">${s.featured ? "Unfeature" : "Feature"}</button>
                  <button class="btn btn-ghost btn-sm" style="color:var(--danger);" type="button" data-del-shop="${esc(s.id)}">Delete</button>
                </td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;

    el.querySelectorAll("[data-approve]").forEach((b) => b.addEventListener("click", () => {
      const s = db.shops.find((x) => x.id === b.dataset.approve);
      if (s) { s.status = "approved"; s.verified = true; S.save(db); toast(`${s.name} approved & live!`, "success"); render(); }
    }));
    el.querySelectorAll("[data-suspend]").forEach((b) => b.addEventListener("click", () => {
      const s = db.shops.find((x) => x.id === b.dataset.suspend);
      if (s) { s.status = "suspended"; S.save(db); toast(`${s.name} suspended`); render(); }
    }));
    el.querySelectorAll("[data-feature]").forEach((b) => b.addEventListener("click", () => {
      const s = db.shops.find((x) => x.id === b.dataset.feature);
      if (s) { s.featured = !s.featured; S.save(db); toast(`${s.name} updated`); render(); }
    }));
    el.querySelectorAll("[data-del-shop]").forEach((b) => b.addEventListener("click", () => {
      const id = b.dataset.delShop;
      db.shops = db.shops.filter((x) => x.id !== id);
      db.campaigns = db.campaigns.filter((c) => c.shopId !== id);
      S.save(db);
      toast("Shop deleted");
      render();
    }));
  }

  function renderCampaigns(el) {
    el.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Shop</th><th>Campaign</th><th>Code</th><th>Boosted</th><th>Views / Claims</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${db.campaigns.map((c) => `
              <tr>
                <td><strong>${esc(c.shopName)}</strong></td>
                <td><strong>${esc(c.product)}</strong><div style="font-size:0.78rem;color:var(--ink-muted);">${esc(c.techniqueName)} · ${c.discount}% off</div></td>
                <td><span class="code-chip">${esc(c.code)}</span></td>
                <td>${c.boosted ? `<span class="status-pill fee">Spotlight</span>` : "Organic"}</td>
                <td>${(c.views || 0).toLocaleString()} / <strong>${(c.claims || 0).toLocaleString()}</strong></td>
                <td><span class="status-pill ${c.status.toLowerCase()}">${esc(c.status)}</span></td>
                <td style="white-space:nowrap;">
                  <button class="btn btn-outline btn-sm" type="button" data-tog-c="${esc(c.id)}">${c.status === "Active" ? "Pause" : "Activate"}</button>
                  <button class="btn btn-outline btn-sm" type="button" data-boost-c="${esc(c.id)}">${c.boosted ? "Unboost" : "Boost"}</button>
                  <button class="btn btn-ghost btn-sm" style="color:var(--danger);" type="button" data-del-c="${esc(c.id)}">Remove</button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
    el.querySelectorAll("[data-tog-c]").forEach((b) => b.addEventListener("click", () => {
      const c = db.campaigns.find((x) => x.id === b.dataset.togC);
      if (c) { c.status = c.status === "Active" ? "Paused" : "Active"; S.save(db); render(); }
    }));
    el.querySelectorAll("[data-boost-c]").forEach((b) => b.addEventListener("click", () => {
      const c = db.campaigns.find((x) => x.id === b.dataset.boostC);
      if (c) { c.boosted = !c.boosted; S.save(db); render(); }
    }));
    el.querySelectorAll("[data-del-c]").forEach((b) => b.addEventListener("click", () => {
      db.campaigns = db.campaigns.filter((x) => x.id !== b.dataset.delC);
      S.save(db);
      toast("Campaign removed");
      render();
    }));
  }

  function renderUsers(el) {
    el.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Assigned Shop</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${db.users.map((u) => {
              const shop = db.shops.find((s) => s.id === u.shopId);
              return `<tr>
                <td><strong>${esc(u.name)}</strong></td>
                <td>${esc(u.email)}</td>
                <td><span class="role-chip ${u.role === "admin" ? "admin" : "owner"}">${esc(u.role)}</span></td>
                <td>${shop ? esc(shop.name) : "—"}</td>
                <td>${esc(u.createdAt || "—")}</td>
                <td><span class="status-pill ${u.status === "Active" ? "active" : "disabled"}">${esc(u.status)}</span></td>
                <td>
                  ${u.role === "admin"
                    ? `<span style="font-size:0.78rem;color:var(--ink-muted);">Protected</span>`
                    : `<button class="btn btn-outline btn-sm" type="button" data-tog-u="${esc(u.id)}">${u.status === "Active" ? "Disable" : "Enable"}</button>`}
                </td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;
    el.querySelectorAll("[data-tog-u]").forEach((b) => b.addEventListener("click", () => {
      const u = db.users.find((x) => x.id === b.dataset.togU);
      if (u) { u.status = u.status === "Active" ? "Disabled" : "Active"; S.save(db); toast(`${u.name} marked ${u.status}`); render(); }
    }));
  }

  function renderRevenue(el) {
    const rows = db.transactions.filter((t) => ledgerFilter === "all" || (ledgerFilter === "boost" ? t.type === "boost" : t.type !== "boost"));
    const totalFeeRev = rows.reduce((s, t) => s + (t.commissionFee || 0) + (t.serviceFee || 0), 0);

    el.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:16px;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="chip ${ledgerFilter === "all" ? "active" : ""}" data-lf="all">All Entries</button>
          <button type="button" class="chip ${ledgerFilter === "order" ? "active" : ""}" data-lf="order">Order Commissions</button>
          <button type="button" class="chip ${ledgerFilter === "boost" ? "active" : ""}" data-lf="boost">Ad Boost Fees</button>
        </div>
        <div style="display:flex;align-items:center;gap:12px;">
          <strong>Platform Total: <span style="color:var(--admin-accent);">${money(totalFeeRev)}</span></strong>
          <button type="button" class="btn btn-admin btn-sm" id="exportCsvBtn">Export CSV</button>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Ref</th><th>Date</th><th>Shop</th><th>Customer / Source</th><th>Description</th><th>Gross</th><th>Platform Revenue</th><th>Owner Net</th><th>Status</th></tr></thead>
          <tbody>
            ${rows.map((t) => {
              const rev = (t.commissionFee || 0) + (t.serviceFee || 0);
              const cls = t.status === "Paid" ? "paid" : t.status === "Pending" ? "pending" : "fee";
              return `<tr>
                <td><strong>${esc(t.id)}</strong></td>
                <td>${esc(t.date)}</td>
                <td>${esc(t.shopName)}</td>
                <td>${esc(t.customerName || "—")}</td>
                <td>${esc(t.item)}</td>
                <td>${money(t.gross)}</td>
                <td style="color:var(--admin-accent);font-weight:700;">${money(rev)}</td>
                <td style="color:var(--pine);font-weight:600;">${money(t.netPayout)}</td>
                <td><span class="status-pill ${cls}">${esc(t.status)}</span></td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>
    `;

    el.querySelectorAll("[data-lf]").forEach((b) => b.addEventListener("click", () => { ledgerFilter = b.dataset.lf; render(); }));
    $("#exportCsvBtn").addEventListener("click", () => {
      const header = ["Ref", "Date", "Shop", "Customer", "Description", "Gross", "CommissionFee", "ServiceFee", "NetPayout", "Status"];
      const lines = [header.join(","), ...rows.map((t) => [t.id, t.date, t.shopName, t.customerName || "", t.item, t.gross, t.commissionFee, t.serviceFee, t.netPayout, t.status].map((v) => `"${String(v).replaceAll('"', '""')}"`).join(","))];
      const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "promotienda-revenue-ledger.csv";
      a.click();
      toast("CSV exported!", "success");
    });
  }

  function renderFees(el) {
    el.innerHTML = `
      <p style="margin:0 0 18px;color:var(--ink-soft);">Changes saved here immediately update the <strong>Owner Plan &amp; Calculator</strong>, <strong>Ad Studio boost fees</strong>, and <strong>order commission splits</strong> across the platform.</p>
      <div class="plan-grid">
        ${db.plans.map((p) => `
          <form class="panel fee-plan-form" data-plan-id="${esc(p.id)}">
            <h3 class="font-display" style="font-size:1.3rem;margin-bottom:14px;">${esc(p.name)}</h3>
            <div class="field" style="margin-bottom:11px;">
              <label>Monthly Price ($)</label>
              <input type="number" step="1" min="0" name="monthlyPrice" value="${p.monthlyPrice}" required />
            </div>
            <div class="field" style="margin-bottom:11px;">
              <label>Annual Price ($/mo)</label>
              <input type="number" step="1" min="0" name="annualPrice" value="${p.annualPrice}" required />
            </div>
            <div class="field" style="margin-bottom:11px;">
              <label>Sales Commission (%)</label>
              <input type="number" step="0.5" min="0" max="40" name="commissionPct" value="${(p.commissionRate * 100).toFixed(1)}" required />
            </div>
            <div class="field" style="margin-bottom:11px;">
              <label>Ad Boost Service Fee ($)</label>
              <input type="number" step="0.5" min="0" name="adBoostFee" value="${p.adBoostFee}" required />
            </div>
            <div class="field" style="margin-bottom:14px;">
              <label>Included Free Boosts / mo</label>
              <input type="number" step="1" min="0" name="monthlyBoostCredits" value="${p.monthlyBoostCredits}" required />
            </div>
            <button class="btn btn-admin btn-block" type="submit">Save ${esc(p.name)} Rates</button>
          </form>
        `).join("")}
      </div>
    `;

    el.querySelectorAll(".fee-plan-form").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const plan = db.plans.find((p) => p.id === form.dataset.planId);
        if (!plan) return;
        plan.monthlyPrice = Number(form.monthlyPrice.value) || 0;
        plan.annualPrice = Number(form.annualPrice.value) || 0;
        plan.commissionRate = Math.min(0.4, Math.max(0, (Number(form.commissionPct.value) || 0) / 100));
        plan.adBoostFee = Math.max(0, Number(form.adBoostFee.value) || 0);
        plan.monthlyBoostCredits = Math.max(0, parseInt(form.monthlyBoostCredits.value, 10) || 0);
        S.save(db);
        toast(`Updated ${plan.name} rates live!`, "success");
      });
    });
  }

  $("#adminLogoutBtn").addEventListener("click", () => {
    S.logout();
    window.location.href = "./index.html";
  });
  $("#adminResetBtn").addEventListener("click", () => {
    db = S.resetAll();
    toast("Platform reset to seeded demo data!", "success");
    render();
  });
  $("#dashMenuBtn").addEventListener("click", () => $("#dashSidebar").classList.toggle("open"));

  render();
})();
