# Swiggy Clone — Group Project

A full-stack **Swiggy Clone** built by a 4-member team, consisting of a shared **Backend** and three separate frontend apps (**Customer App**, **Delivery Partner App**, and **Restaurant Partner App**).

- **Repository:** https://github.com/goutham-11-16/Swiggy-CLone
- **Team Lead:** Goutham (Backend)

---

## Team & Work Allocation

| Role | Member | Folder | Responsibility |
| --- | --- | --- | --- |
| **Team Lead & Backend** | Goutham | [`backend/`](./backend) | APIs, database, authentication, order lifecycle, real-time updates |
| **Customer App** | Member 2 *(TBD)* | [`customer-app/`](./customer-app) | Browse restaurants, menu, cart, checkout, live order tracking |
| **Delivery Partner App** | Member 3 *(TBD)* | [`delivery-app/`](./delivery-app) | Incoming delivery requests, accept/reject, pickup & delivery status, earnings |
| **Restaurant Partner App** | Member 4 *(TBD)* | [`restaurant-app/`](./restaurant-app) | Menu management (CRUD), accept/reject orders, preparing/ready status, sales view |

For detailed features and phases, see **[WORK_ALLOCATION.md](./WORK_ALLOCATION.md)**.

---

## Quick Start for Teammates

### 1. Clone the repository (first time only)

```bash
git clone https://github.com/goutham-11-16/Swiggy-CLone.git
cd Swiggy-CLone
```

### 2. Always pull the latest changes before working

```bash
git checkout main
git pull origin main
```

### 3. Create your own branch

```bash
# Example:
git checkout -b feat/customer-home-page
```

### 4. Work only inside your assigned folder

- Backend → `backend/`
- Customer App → `customer-app/`
- Delivery App → `delivery-app/`
- Restaurant App → `restaurant-app/`

### 5. Push your work & open a Pull Request

```bash
git add .
git commit -m "feat(customer): add restaurant listing page"
git push origin feat/customer-home-page
```

Then go to GitHub and open a **Pull Request (PR)** into `main`.

---

## Important Docs

- **[CONTRIBUTING.md](./CONTRIBUTING.md)** — Mandatory Git rules, branch naming, PR workflow, and team etiquette.
- **[WORK_ALLOCATION.md](./WORK_ALLOCATION.md)** — Feature checklist for each of the 4 members and project milestones.
- **[API_CONTRACT.md](./API_CONTRACT.md)** — Shared API endpoints and data flow between Backend and all three apps.
