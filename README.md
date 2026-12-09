# PizzaVilla — OIBSIP Web Development Level 3

## Overview
PizzaVilla is a React + TypeScript + Vite pizza-ordering **frontend prototype** with a responsive menu, custom 3D pizza builder, cart, checkout demonstration, and floating ingredient visuals.

## Run locally
1. Install Node.js (LTS).
2. Open this project folder in VS Code.
3. Run `npm install` followed by `npm run dev`.
4. Open the local URL shown in the terminal (normally http://localhost:5173).
5. To check a production build, run `npm run build`.

## Project structure
- `src/main.tsx` — React application and routes
- `src/style.css` — application styles
- `public/` — images and other static assets
- `index.html` — application entry point
- `package.json` / `package-lock.json` — dependencies
- `screenshots/` — add screenshots of tested application screens

## Implemented in this submitted source
- Pizza menu, product details, cart and demonstration checkout
- Interactive custom pizza builder with Three.js
- Light/dark interface and floating ingredient visuals
- Frontend demonstration pages for ordering and tracking

## Not yet implemented / limitations
This submission is **not yet a complete full-stack system**. Supabase email-verification registration, JWT-protected customer/admin access, persistent inventory, automatic ingredient stock deduction, admin low-stock email scheduling, live order tracking, and verified PayHere Sandbox payments have **not been established as working in this source**. Do not represent the demo checkout as a real payment or fulfilled order. Some product images may require an internet connection.

## Screenshots / output evidence
Add your own screenshots to `screenshots/` after running and testing: `01-home.png`, `02-menu.png`, `03-pizza-builder.png`, `04-cart.png`, `05-checkout.png`. Add screenshots of authentication, admin, inventory, and tracking only after those features are actually implemented and verified.

## Submission notes
The archive omits `node_modules/` and generated `dist/` files intentionally. Recreate dependencies with `npm install` and output with `npm run build`.
