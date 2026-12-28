# Pizzabi — Cafe Digital Menu & Owner Admin Dashboard (Frontend)

Frontend-only React + Vite + Vanilla CSS implementation inspired by the Pizzabi QR Ordering & Cafe Management experience.

## Features Included

### Customer Digital Menu (`#/`)
- **Warm editorial design**: Cream parchment background with subtle geometric pattern, Playfair Display serif headings, Plus Jakarta Sans body typography, Terracotta orange & Pure-Veg green accents.
- **Animated hero card**: Slow-rotating overhead wood-fired pizza plate inside concentric rings with an orbiting terracotta dot.
- **Promo cards**: 1-click `FIRST01` coupon auto-apply & `Explore Pizzas` shortcut.
- **Live search & category pills**: Filter 16 pure-veg dishes across Pizzas, Burgers, Pasta, Shakes, Sandwiches, Mocktails, and Sides.
- **Dish customization modal**: Choose sizes (Regular/Medium/Large), extra add-ons, cooking notes, and quantity.
- **Special Combo Packs**: Quick-add feast/munch/couple combos with savings badge.
- **Verified Guest Reviews carousel** + interactive **Rate Your Order** modal.
- **Slide-over Order Bag drawer**: Dine-In / Pickup / Delivery mode selector, Promo code box, cookie-autofilled Customer Details, Table selector (auto-selected on QR scan), UPI QR payment preview + UTR field vs Cash/Counter, live Bill Summary.
- **Live Order Tracking modal**: Track by Mobile Number or Order ID with 5-step progress tracker (`Pending → Accepted → Preparing → Ready / Out → Completed`).
- **Cookie Consent Banner & Preferences modal**: Saves real browser cookies (`pizzabi_cookie_consent`, `pizzabi_customer`, `pizzabi_promo`, `pizzabi_table`) with live cookie inspector.

### Owner Admin Dashboard (`#/admin`)
All 14 modules synced live with the Customer Menu via `localStorage`:
1. Live Orders (status tabs, Accept/Advance/Reject, Settle Payment, Edit Items, Delivery Partner + WhatsApp Dispatch)
2. Order History (search & filter)
3. 80mm Thermal Billing & A4 Invoice Preview (GST toggle, Print 80mm, Print A4, Save PDF)
4. Table QR Codes (real scannable QR codes + Simulate Scan)
5. Menu & Stock (add/edit/delete dishes, toggle Special & In Stock)
6. Combo Packs
7. Guest Reviews moderation
8. Daily Expenses (live-updates KPI Net Profit)
9. Customers & Udhar Ledger
10. Coupons & Offers
11. WhatsApp Message Templates
12. Sales & Expenses Report (visual bar chart + CSV export)
13. Storefront Designs (live brand name, announcement bar, UPI ID, accent color)
14. CMS, Security & Team + Reset Demo Data

## Running Locally

```bash
npm install
npm run dev
```

## Connecting a Real Backend Later
All browser persistence (`localStorage` and cookies) is isolated in:
- `src/utils/storage.js`
- `src/context/StoreContext.jsx`

Swap those helpers with your Supabase, Firebase Firestore, or Node/Express API calls when ready — no UI rewrite needed.
