# Promotienda — Role-Based Web Platform

**Promotienda** is a centralized, web-based platform that helps local and small businesses overcome low online visibility with built-in advertising techniques and transparent service fees/commissions—now separated into **three distinct role-based interfaces**.

## Separate Role Views

| Role | Entry Page | Access | Features |
| :--- | :--- | :--- | :--- |
| **Customer** | `index.html` | **Public (No Login)** | Browse approved local shops, products, services, active promotions & coupon codes, interactive neighborhood map, saved bookmarks, and guest order reservation (no internal commission info exposed). |
| **Shop Owner** | `owner.html` | **Login / Register** via `auth.html` | Scoped strictly to the owner's own shop: overview KPIs, edit shop & manage products/services, **6-technique Ad Studio** (Directory Ad, Printable Flyer, Social Caption & Boost fee toggle), campaign controls, sales & commission payout ledger, plan switcher & profit calculator. |
| **Admin** | `admin.html` | **Admin Login** via `auth.html?mode=admin` | Platform-wide command center: approve/suspend/feature shops, moderate/boost/remove ad campaigns, enable/disable owner accounts, revenue & commission ledger with **CSV export**, and live **Fee & Commission Settings** editor. |

## Demo Accounts (Prototype)

- **Shop Owner (Hearth & Crumb Bakery):** `elena@hearthandcrumb.local` / `owner123`
- **Shop Owner (Roast & Linden Coffee):** `david@roastandlinden.local` / `owner123`
- **Administrator:** `admin@promotienda.local` / `admin123`
- **New Shop Owner:** Click **Register Shop** on `auth.html?mode=register` to create an owner account and submit a new shop (appears as *Pending Approval* until approved by an Admin).

> **Note:** This static demo uses browser `localStorage` for persistence and simulated authentication. For production deployment (e.g., on XAMPP with PHP/MySQL or Node.js), replace `data.js` storage/auth with server-side endpoints, password hashing (`bcrypt`/`argon2`), and session tokens.

## Run Locally

- **Via XAMPP:** Start **Apache** and open `http://localhost/Promotienda/`
- **Via Node.js:** Run `node server.js` and open `http://127.0.0.1:4173`
- **Directly:** Double-click `index.html`
