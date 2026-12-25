# API Contract (Starter Draft)

This document keeps the **Backend** and all **3 Frontend Apps** aligned.
Until the backend endpoints are live, frontend members should build their UI using mock JSON that matches this shape.

> **Base URL (local dev):** `http://localhost:5000/api` *(update once backend port is finalized)*

---

## Roles & Order Statuses

**User Roles:**
- `customer`
- `restaurant`
- `delivery`

**Order Status Flow:**
```
PLACED -> ACCEPTED -> PREPARING -> READY_FOR_PICKUP -> OUT_FOR_DELIVERY -> DELIVERED
```
*(Can also transition to `CANCELLED` before pickup.)*

---

## Auth (All Apps)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/auth/register` | Register a new user (`role`: `customer` / `restaurant` / `delivery`) |
| `POST` | `/auth/login` | Login and receive auth token + user profile |
| `GET` | `/auth/me` | Get currently logged-in user profile |

---

## Customer App Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/restaurants` | List restaurants (supports search/filter query params) |
| `GET` | `/restaurants/:id` | Get restaurant details + menu items |
| `POST` | `/orders` | Place a new order |
| `GET` | `/orders/my` | Get logged-in customer's active & past orders |
| `GET` | `/orders/:id` | Get single order details & live status |

---

## Restaurant Partner App Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/restaurant/menu` | Add a new menu item |
| `PATCH` | `/restaurant/menu/:itemId` | Update menu item details or availability |
| `DELETE` | `/restaurant/menu/:itemId` | Delete a menu item |
| `GET` | `/restaurant/orders` | List incoming, active, and past orders |
| `PATCH` | `/restaurant/orders/:orderId/status` | Update status (`ACCEPTED`, `CANCELLED`, `PREPARING`, `READY_FOR_PICKUP`) |

---

## Delivery Partner App Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `PATCH` | `/delivery/availability` | Toggle partner `online` / `offline` |
| `GET` | `/delivery/orders/available` | List orders ready for pickup |
| `POST` | `/delivery/orders/:orderId/accept` | Accept a delivery request |
| `PATCH` | `/delivery/orders/:orderId/status` | Update status (`OUT_FOR_DELIVERY`, `DELIVERED`) |
| `GET` | `/delivery/orders/history` | Get completed deliveries & earnings |

---

## Changing an Endpoint

If any frontend member needs a new field or endpoint:
1. Message the Backend Lead (Goutham).
2. Update this file in a PR so all 4 members stay in sync.
