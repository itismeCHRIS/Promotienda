/* =========================================================
   Promotienda — Role-Based Auth & Owner Registration
   Handles Owner Login, Owner+Shop Registration, Admin Login
   ========================================================= */

(function () {
  "use strict";

  const S = window.PromotiendaStore;
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function showAlert(msg, type = "error") {
    $("#authAlert").innerHTML = msg ? `<div class="alert-box ${type}">${S.esc(msg)}</div>` : "";
  }

  function switchMode(mode) {
    const valid = ["login", "register", "admin"];
    if (!valid.includes(mode)) mode = "login";
    showAlert("");

    $$(".auth-tabs button").forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
    $("#ownerLoginForm").style.display = mode === "login" ? "block" : "none";
    $("#registerForm").style.display = mode === "register" ? "block" : "none";
    $("#adminLoginForm").style.display = mode === "admin" ? "block" : "none";

    if (history.replaceState) {
      history.replaceState(null, "", `?mode=${mode}`);
    }
  }

  function init() {
    const params = new URLSearchParams(window.location.search);
    const initialMode = params.get("mode") || "login";

    // If user is already signed in and hits login cleanly, offer a quick link banner
    const existing = S.getSession();
    switchMode(initialMode);
    if (existing) {
      const dest = existing.role === "admin" ? "./admin.html" : "./owner.html";
      const label = existing.role === "admin" ? "Admin Console" : "Owner Dashboard";
      $("#authAlert").innerHTML = `
        <div class="alert-box success" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <span>Signed in as <strong>${S.esc(existing.name)}</strong> (${S.esc(existing.role)}).</span>
          <div style="display:flex;gap:8px;">
            <a href="${dest}" class="btn btn-pine btn-sm">Go to ${label}</a>
            <button type="button" class="btn btn-outline btn-sm" id="quickSignOutBtn">Sign Out</button>
          </div>
        </div>
      `;
      $("#quickSignOutBtn")?.addEventListener("click", () => {
        S.logout();
        showAlert("");
      });
    }

    $$(".auth-tabs button").forEach((btn) => {
      btn.addEventListener("click", () => switchMode(btn.dataset.mode));
    });

    $$("[data-fill-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.fillTarget;
        if (target === "owner") {
          $("#ownerEmail").value = btn.dataset.fillEmail;
          $("#ownerPassword").value = btn.dataset.fillPass;
        } else {
          $("#adminEmail").value = btn.dataset.fillEmail;
          $("#adminPassword").value = btn.dataset.fillPass;
        }
        showAlert("Demo credentials filled — click Sign In.", "success");
      });
    });

    $("#ownerLoginForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const res = S.authenticate($("#ownerEmail").value, $("#ownerPassword").value, "owner");
      if (!res.ok) {
        showAlert(res.error, "error");
        return;
      }
      window.location.href = "./owner.html";
    });

    $("#adminLoginForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const res = S.authenticate($("#adminEmail").value, $("#adminPassword").value, "admin");
      if (!res.ok) {
        showAlert(res.error, "error");
        return;
      }
      window.location.href = "./admin.html";
    });

    $("#registerForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const pass = $("#regPass").value;
      const confirm = $("#regConfirm").value;
      if (pass !== confirm) {
        showAlert("Passwords do not match. Please check and try again.", "error");
        return;
      }
      const res = S.registerOwner({
        ownerName: $("#regOwnerName").value,
        email: $("#regEmail").value,
        password: pass,
        shopName: $("#regShopName").value,
        category: $("#regCategory").value,
        neighborhood: $("#regNeighborhood").value,
        address: $("#regAddress").value,
        phone: $("#regPhone").value,
        planId: $("#regPlan").value,
        tagline: $("#regTagline").value,
        firstProduct: $("#regProduct").value,
        firstPrice: $("#regPrice").value
      });
      if (!res.ok) {
        showAlert(res.error, "error");
        return;
      }
      window.location.href = "./owner.html?welcome=1";
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
