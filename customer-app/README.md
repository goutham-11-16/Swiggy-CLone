# Swiggy Customer App (`customer-app/`)

Modern, responsive customer frontend for the **Swiggy Clone** group project, built with **React 18**, **Vite**, **JavaScript**, and modular **CSS**.

## Quick Start

```bash
cd customer-app
npm install
cp .env.example .env
npm run dev
```

App runs at `http://localhost:5173`.

## Features

- **Homepage** — Orange & white Swiggy-inspired theme, hero banner, promo offers, food category carousel, restaurant discovery grid, and responsive footer.
- **Navigation Bar** — Brand logo, interactive location selector modal, search bar, login/profile menu, and live cart drawer badge.
- **Search & Filters** — Instant search across restaurants and cuisines, category chips, Pure Veg filter, Rating 4.0+ filter, Fast Delivery, Open Now, and sorting (Relevance, Delivery Time, Rating, Cost Low→High / High→Low).
- **Restaurant Menu Page** — Restaurant header banner, ratings/cost/delivery time, menu category tabs, veg/non-veg filter, in-menu search, and add-to-cart quantity steppers.
- **Cart & Checkout** — Persistent cart (`localStorage`), single-restaurant conflict prompt, quantity controls, saved delivery addresses + new address form, promo code selector, price breakdown (matching backend default ₹40 delivery fee), and order placement.
- **Login & Signup** — Clean authentication screens wired to the backend contract (`POST /auth/register`, `POST /auth/login`, `GET /auth/me`) with instant mock fallback when the backend is unavailable.
- **Orders & Live Tracking** — Active orders with step-by-step tracker following the backend status state machine (`PLACED → ACCEPTED → PREPARING → READY_FOR_PICKUP → OUT_FOR_DELIVERY → DELIVERED` or `CANCELLED`), demo status progression control in mock mode, and past order history with one-click reorder.
- **Customer Profile** — Account details, saved delivery addresses management, quick links to orders, and sign out.

## API Alignment

All API calls in `src/services/api.js` strictly follow [`../API_CONTRACT.md`](../API_CONTRACT.md):

- `GET /health`
- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `GET /restaurants` (`search`, `cuisine`, `openOnly`)
- `GET /restaurants/:id`
- `POST /orders`
- `GET /orders/my`
- `GET /orders/:id`

By default (`VITE_USE_MOCK_DATA=true`), realistic mock data aligned with the backend Firestore schema is used so the app works immediately without running the backend server. Set `VITE_USE_MOCK_DATA=false` and `VITE_API_BASE_URL=http://localhost:5000/api` in `.env` to connect to the live backend (with graceful fallback if unreachable).

## Folder Structure

```text
customer-app/
├── public/
│   └── images/           # Local food & hero photography
├── src/
│   ├── components/       # Reusable UI components & CSS modules/files
│   ├── context/          # Auth, Cart, Location, Orders, Toast contexts
│   ├── data/             # Mock restaurants, menus, categories, offers, orders
│   ├── pages/            # Route-level pages
│   ├── services/         # API client following API_CONTRACT.md
│   ├── styles/           # Design tokens & global styles
│   ├── utils/            # Currency formatting & helpers
│   ├── App.jsx           # Routing & layout shell
│   └── main.jsx          # App entrypoint
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```
