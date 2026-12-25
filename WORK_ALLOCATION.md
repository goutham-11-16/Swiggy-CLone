# Work Allocation & Project Milestones

This document defines what each team member owns for the **Swiggy Clone**.

---

## Role 1: Backend — Goutham (Team Lead)

**Folder:** `backend/`

### Responsibilities
- Project setup, database schema, and environment configuration (`.env.example`)
- User authentication & role-based access (`customer`, `restaurant`, `delivery`)
- Restaurant & menu CRUD APIs
- Cart & Order placement APIs
- Order status state machine:
  `PLACED` → `ACCEPTED` → `PREPARING` → `READY_FOR_PICKUP` → `OUT_FOR_DELIVERY` → `DELIVERED` (or `CANCELLED`)
- Delivery partner assignment & status update APIs
- API documentation in `API_CONTRACT.md`
- Reviewing and merging Pull Requests into `main`

---

## Role 2: Swiggy Customer App — Member 2 *(TBD)*

**Folder:** `customer-app/`

### Responsibilities
- Auth screens: Login, Signup, Profile
- Home screen: Categories, restaurant cards, search & filter (veg/rating/price)
- Restaurant detail page: Menu list, add/remove items, item customization
- Cart & Checkout: Quantity update, delivery address, price breakdown, place order
- Orders screen: Active order tracking (live status steps) & past order history
- Handle loading, empty, and error states cleanly

---

## Role 3: Swiggy Delivery Partner App — Member 3 *(TBD)*

**Folder:** `delivery-app/`

### Responsibilities
- Auth screen: Delivery partner login/signup & profile
- Availability toggle: Go **Online / Offline**
- Incoming delivery requests list: Restaurant pickup address, customer drop address, distance/payout
- Accept / Reject delivery request
- Active delivery screen: Step-by-step buttons (`Picked Up` → `On the Way` → `Delivered`)
- Delivery history & basic earnings summary

---

## Role 4: Swiggy Restaurant Partner App — Member 4 *(TBD)*

**Folder:** `restaurant-app/`

### Responsibilities
- Auth screen: Restaurant login/signup & restaurant profile setup (name, address, timings, open/closed toggle)
- Menu management: Add, edit, delete menu items, toggle item **In Stock / Out of Stock**
- Incoming orders dashboard: View new orders and **Accept / Reject**
- Active orders workflow: Update order status (`Preparing` → `Ready for Pickup`)
- Past orders & basic sales summary (total orders, total revenue)

---

## Suggested Milestones

| Phase | Goal |
| --- | --- |
| **Phase 1 — Setup** | Everyone clones repo, creates folder scaffold (React/Next/Flutter/etc.), pushes initial branch, confirms `git pull` workflow works. |
| **Phase 2 — Auth & Core UI** | Backend finishes Auth + Restaurant/Menu APIs. All 3 apps build Login/Signup and main dashboard UI (using mock data if API isn't ready yet). |
| **Phase 3 — Core Order Flow** | Restaurant adds menu → Customer places order → Restaurant accepts & prepares → Delivery accepts & delivers. |
| **Phase 4 — Polish & Demo** | Fix bugs, connect all screens to live backend, test end-to-end flow, prepare final presentation/demo. |
