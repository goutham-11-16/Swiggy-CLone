# Backend (`backend/`)

Shared backend for all three Swiggy Clone apps (**Customer App**, **Delivery Partner App**, **Restaurant Partner App**), powered by **Firebase Cloud Functions v2 (Express REST API)** + **Cloud Firestore** + **Firebase Auth**.

- **Owner:** Goutham (Team Lead)
- **Firebase Project ID:** `swiggy-clone-1116`
- **Firebase Console:** https://console.firebase.google.com/project/swiggy-clone-1116/overview
- **Region:** `asia-south1`

---

## Structure

```text
backend/
├── index.js              # Firebase Cloud Functions v2 entry (exports.api)
├── server.js             # Local Express server (http://localhost:5000/api)
├── package.json
├── .env.example
├── scripts/
│   └── seed.js           # Seeds 3 sample restaurants + menus into Firestore
└── src/
    ├── app.js            # Express app, CORS, routes, error handling
    ├── firebase.js       # firebase-admin initialization
    ├── constants.js      # Roles, order statuses, state transitions
    ├── middleware/
    │   └── auth.js       # Firebase ID token verification & role guard
    └── routes/
        ├── auth.js       # /auth/register, /auth/login, /auth/me
        ├── restaurants.js# /restaurants, /restaurants/:id
        ├── orders.js     # /orders, /orders/my, /orders/:id
        ├── restaurant.js # /restaurant/menu CRUD, /restaurant/orders, status
        └── delivery.js   # /delivery/availability, /available, /accept, /status, /history
```

---

## Run Locally

```bash
cd backend
npm install
cp .env.example .env
# Set GOOGLE_APPLICATION_CREDENTIALS or run via Firebase emulators:
npm run dev
```

Or run with the Firebase Local Emulator Suite:

```bash
npm run serve
```

## Seed Sample Data

```bash
cd backend
GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccountKey.json npm run seed
```

## Deploy to Firebase

From the repository root:

```bash
# Deploy Firestore rules & indexes (works on free Spark plan)
firebase deploy --only firestore --project swiggy-clone-1116

# Deploy Cloud Functions REST API (requires Blaze pay-as-you-go plan)
firebase deploy --only functions --project swiggy-clone-1116
```

Once Functions are deployed, the live base URL will be:
```text
https://asia-south1-swiggy-clone-1116.cloudfunctions.net/api
```

> **Note:** On the free **Spark plan**, all three frontend apps can connect directly to **Firebase Auth + Cloud Firestore** using the protected rules in [`../firestore.rules`](../firestore.rules).
