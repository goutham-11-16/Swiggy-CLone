# Team Rules & Git Workflow

> **Every team member MUST read and follow this document before writing any code.**

---

## 1. Golden Rules

1. **Always pull before you start.** Never start coding without pulling the latest updates from `main`.
2. **Never push directly to `main`.** Always work on your own feature branch and open a Pull Request (PR).
3. **Stay in your lane (folder).** Only modify files inside your assigned folder (`backend/`, `customer-app/`, `delivery-app/`, or `restaurant-app/`). If you need a change in someone else's folder or in a shared `.md` file, tell the team lead first.
4. **Never commit secrets.** Do **not** push `.env` files, API keys, passwords, or database credentials. Keep a `.env.example` instead.
5. **Never commit junk folders.** Do not push `node_modules/`, `build/`, `dist/`, `.venv/`, or `__pycache__/`.
6. **Communicate blockers early.** If you're stuck on an API or bug for more than 1 hour, message the team group so nobody is blocked silently.

---

## 2. Daily Git Routine

Follow these exact steps every single day you work on the project:

### Before you start coding

```bash
git checkout main
git pull origin main
git checkout -b <your-branch-name>
```

If you are continuing an existing branch:

```bash
git checkout <your-branch-name>
git pull origin main
```

### While coding

Commit small, meaningful chunks:

```bash
git status
git add .
git commit -m "<type>(<scope>): <short description>"
```

### When your task is done

```bash
git pull origin main
git push origin <your-branch-name>
```

Then open a **Pull Request (PR)** on GitHub targeting `main` and notify the team lead (Goutham) to review and merge it.

---

## 3. Branch Naming Convention

Use the format: `<type>/<app>-<short-feature-name>`

| Type | When to use | Example |
| --- | --- | --- |
| `feat` | New feature or page | `feat/customer-cart-page` |
| `fix` | Bug fix | `fix/delivery-status-update` |
| `ui` | Styling / layout changes | `ui/restaurant-dashboard` |
| `docs` | Documentation updates | `docs/update-api-contract` |
| `chore` | Setup, config, dependencies | `chore/backend-db-setup` |

---

## 4. Commit Message Convention

Use the format: `<type>(<scope>): <what you did>`

Valid scopes: `backend`, `customer`, `delivery`, `restaurant`, `docs`

**Good examples:**
- `feat(backend): add login and signup APIs`
- `feat(customer): add search bar for restaurants`
- `feat(delivery): show active delivery requests`
- `feat(restaurant): add form to create menu item`
- `fix(customer): calculate cart total correctly`

**Bad examples:**
- `update`
- `final code`
- `changes`
- `asdfg`

---

## 5. Handling Merge Conflicts

If `git pull origin main` shows a merge conflict:
1. **Do NOT panic and do NOT force push (`git push --force`).**
2. Check which files have conflicts with `git status`.
3. Open the conflicted file(s), look for `<<<<<<<`, `=======`, `>>>>>>>`, and keep the correct code.
4. Save, then run:
   ```bash
   git add .
   git commit -m "chore(<scope>): resolve merge conflict with main"
   ```
5. If unsure, ping the team lead before resolving.

---

## 6. Pull Request (PR) Checklist

Before asking the team lead to merge your PR, confirm:
- [ ] I pulled the latest `main` before pushing.
- [ ] My code runs locally without errors.
- [ ] I only modified files inside my assigned folder.
- [ ] No `.env`, secrets, or `node_modules/` are included.
- [ ] My PR has a clear title and short description of what changed.
