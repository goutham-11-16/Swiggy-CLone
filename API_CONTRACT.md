# API Contract

This document keeps the **Backend** and all **3 Frontend Apps** aligned.

- **Firebase Project ID:** `swiggy-clone-1116`
- **Local Dev Base URL:** `http://localhost:5000/api`
- **Cloud Functions Base URL (once Blaze enabled & deployed):** `https://asia-south1-swiggy-clone-1116.cloudfunctions.net/api`
- **Health Check:** `GET /health`

---

## Authentication Header

For all protected routes, sign in with Firebase Auth and send:

```http
Authorization: Bearer <Firebase_ID_Token>
```

---

## Roles & Order Statuses

**User Roles:**
- `customer`
- `restaurant`
- `delivery`

**Order Status Flow:**
```text
PLACED -> ACCEPTED -> PREPARING -> READY_FOR_PICKUP -> OUT_FOR_DELIVERY -> DELIVERED
```
*(Can transition to `CANCELLED` by customer while `PLACED`, or by restaurant while `PLACED` / `ACCEPTED`.)*

---

## Auth (All Apps)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Create user (`name`, `email`, `password`, `role`, optional `restaurant` object for restaurant role). Returns `user`, `restaurant`, `customToken`. |
| `POST` | `/auth/login` | Public | Verify Firebase `idToken` from client SDK and return `user` profile. |
| `GET` | `/auth/me` | Required | Get currently logged-in user profile. |

---

## Customer App Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/restaurants` | Public | List restaurants (query params: `search`, `cuisine`, `openOnly=true`). |
| `GET` | `/restaurants/:id` | Public | Get restaurant details + `menu` array. |
| `POST` | `/orders` | `customer` | Place order (`{ restaurantId, items: [{ itemId, quantity }], deliveryAddress }`). Prices are verified server-side from Firestore. |
| `GET` | `/orders/my` | `customer` | Get logged-in customer's active & past orders. |
| `GET` | `/orders/:id` | Participant | Get single order details & `statusHistory`. |

---

## Restaurant Partner App Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/restaurant/menu` | `restaurant` | Add a menu item (`name`, `price`, optional `description`, `category`, `isVeg`, `isAvailable`, `imageUrl`). |
| `PATCH` | `/restaurant/menu/:itemId` | `restaurant` | Update menu item details or `isAvailable`. |
| `DELETE` | `/restaurant/menu/:itemId` | `restaurant` | Delete a menu item. |
| `GET` | `/restaurant/orders` | `restaurant` | List incoming, active, and past orders for this restaurant. |
| `PATCH` | `/restaurant/orders/:orderId/status` | `restaurant` | Update status (`ACCEPTED`, `CANCELLED`, `PREPARING`, `READY_FOR_PICKUP`). |

---

## Delivery Partner App Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `PATCH` | `/delivery/availability` | `delivery` | Toggle partner `{ isOnline: true | false }`. |
| `GET` | `/delivery/orders/available` | `delivery` | List orders with status `READY_FOR_PICKUP` and no assigned partner. |
| `POST` | `/delivery/orders/:orderId/accept` | `delivery` | Atomically accept a delivery request (uses Firestore transaction). |
| `PATCH` | `/delivery/orders/:orderId/status` | `delivery` | Update status (`OUT_FOR_DELIVERY`, `DELIVERED`). |
| `GET` | `/delivery/orders/history` | `delivery` | Get deliveries + earnings summary (`completedDeliveries`, `totalEarnings`). |

---

## Firestore Collections (Direct Client SDK Access)

Protected by [`firestore.rules`](./firestore.rules):
- `users/{uid}` — User profile & role
- `restaurants/{restaurantId}` — Restaurant metadata (public read)
- `restaurants/{restaurantId}/menu/{itemId}` — Menu items (public read)
- `orders/{orderId}` — Order lifecycle documents (role-restricted read/write)

---

## Changing an Endpoint

If any frontend member needs a new field or endpoint:
1. Message the Backend Lead (Goutham).
2. Update this file in a PR so all 4 members stay in sync.
