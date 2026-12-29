# Promotienda — Web-Based Local Business Platform

**Promotienda** is a centralized, web-based platform designed to help local and small businesses overcome low online visibility. Instead of relying on scattered social media pages or costly ad campaigns, business owners get one easy-to-use hub to showcase products, services, discounts, and contact information—while shoppers discover nearby local businesses through search, category filters, and an interactive neighborhood map.

## Key Features

- **Home Overview** — Explains the local visibility challenge, highlights featured neighborhood shops, live coupon deals, and built-in advertising techniques.
- **Discover Local Shops (`#discover`)** — Searchable business directory with category filters, `Active Deal` / `Open Now` / `Saved Only` toggles, sorting, and a synchronized **Map + List** view with clickable pins.
- **Storefront Modal & Commission Flow** — Displays products, services, active promo codes, hours, story, and contact details, plus a simulated order checkout showing the exact Promotienda commission split.
- **Ad Studio (`#ad-studio`)** — Built-in marketing builder with **6 advertising techniques** (*Flash Sale Urgency*, *Bundle & Save Combo*, *First-Visit Welcome*, *Local Spotlight Story*, *Loyalty Repeat Reward*, and *Weekend Market Special*), live multi-format previews (*Directory Ad*, *Printable Flyer*, *Social Caption & Hashtags*), and optional Local Spotlight Boost service fee selection.
- **Pricing, Service Fees & Commission (`#pricing`)** — Three transparent plans (`Starter Local`, `Growth Shop`, `Neighborhood Pro`) with Monthly/Annual billing toggle, full fee schedule table, and an interactive **Commission & Take-Home Profit Calculator**.
- **Owner Portal (`#portal`)** — Dashboard with KPI cards, campaign management (pause/resume/delete), **Commission Ledger**, quick-add product/service form, and a **Register Shop** flow. All changes persist in the browser via `localStorage`.

## Run Locally

### Option 1: Node.js static server
```bash
node server.js
```
Then open `http://127.0.0.1:4173` in your browser.

### Option 2: Direct open
Open `index.html` directly in any modern web browser.

## Project Structure

```text
promotienda/
├── index.html      # Multi-view app layout and modals
├── styles.css      # Editorial responsive design system
├── data.js         # Seeded shops, ad techniques, pricing plans, and ledger
├── app.js          # App logic, filters, map sync, Ad Studio, calculator & localStorage
├── server.js       # Zero-dependency Node.js local static server
└── assets/         # Editorial shop & hero photography
```
