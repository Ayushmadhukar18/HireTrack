# Testing & debugging notes

## Automated tests

| Suite | Command | What it covers |
| --- | --- | --- |
| API integration | `npm test --prefix server` | Auth, validation, CRUD, data isolation, search and filters, pagination, drag-and-drop ordering, reminders, CSV export, dashboard aggregation, error format, security headers |
| Client | `npm test --prefix client` | Login flow (validation, success, server error), optimistic board move, form schema and payload conversion, formatting helpers, badges |

The API tests run against a real in-memory MongoDB (`mongodb-memory-server`), so queries, indexes, hooks and aggregations are exercised for real. Each test file gets its own database, and collections are wiped after every test.

## Manual test checklist

These are the main user workflows, checked in the browser (Chrome, light and dark mode, desktop 1440px and mobile 390px):

| # | Workflow | Expected result |
| --- | --- | --- |
| 1 | Register with a weak password | The live checklist shows which rules fail; submit is blocked |
| 2 | Register with an email that already exists | "An account with this email already exists" under the email field |
| 3 | Log in with a wrong password | Generic "Invalid email or password" banner |
| 4 | Reload the page while logged in | The session is restored with no flash of the login page |
| 5 | Visit `/board` while logged out | Redirected to `/login`, then back to `/board` after logging in |
| 6 | Add an application with an empty company, `ftp://` URL, or min salary above max | Inline errors on each field; nothing is sent |
| 7 | Drag a card from Applied to Interview | The card moves instantly, the timeline shows "Moved to Interview", and dashboard numbers update |
| 8 | Stop the API, then drag a card | The card snaps back and an error toast appears (optimistic rollback) |
| 9 | Reorder cards within a column and reload | The order is kept |
| 10 | Search "react" and filter by High priority | Board and list update after a short debounce |
| 11 | Set a follow-up date in the past | Shows as overdue (red) on the card, the Reminders page, the dashboard and the sidebar badge |
| 12 | Tick a reminder as done | It disappears everywhere and the badge count drops |
| 13 | Export CSV and open it in Excel or Sheets | All rows present; a company named `=SUM(1)` is shown as text, not run as a formula |
| 14 | `⌘K` → type a company → Enter | The detail drawer for that application opens |
| 15 | Press `N` on any page | The new-application form opens (ignored while typing in a field) |
| 16 | Delete an application | Confirmation dialog, toast, and it's removed from the board and stats |
| 17 | Change the weekly goal in Settings | The sidebar progress card updates |
| 18 | Open the app at phone width | The sidebar becomes a slide-out menu; the board scrolls sideways |

## Bugs found and fixed during development

1. **Reordering cards changed other cards' "last updated" time.**
   *Symptom:* after dragging one card, every card in the same column showed "updated a few seconds ago" in "Recently updated" on the dashboard.
   *Cause:* the server renumbers a column's `order` values with `bulkWrite`, and Mongoose timestamps were bumping `updatedAt` on every renumbered document.
   *Fix:* `bulkWrite(updates, { timestamps: false })`. A regression test ("does not touch updatedAt of cards that were only renumbered") failed before the fix and passes after it.

2. **Salaries showed as "$80.0K" in some environments.**
   *Cause:* `Intl.NumberFormat` with `style: 'currency'` defaults `minimumFractionDigits` to 2 in some ICU builds, which clashes with compact notation.
   *Fix:* set `minimumFractionDigits: 0` explicitly. The client unit test `format.test.js` caught this.

3. **The whole page shifted sideways while dragging a card near the right edge.**
   *Cause:* dnd-kit auto-scrolls every scrollable ancestor, including the document, which can scroll programmatically even with `overflow-x: hidden`.
   *Fix:* restrict auto-scroll to the board's own scroll container (`autoScroll.canScroll`) and clip horizontal overflow on `html` and `body`.

4. **The mobile header overflowed.**
   *Cause:* the desktop "New application" button combined `hidden sm:inline-flex` with the button's own `inline-flex` class, and `inline-flex` won, so the full button rendered on phones and squeezed the search field.
   *Fix:* wrap the responsive variants in elements that own the visibility classes.

5. **React lint errors from the new React Compiler rules** (`set-state-in-effect`, `purity`).
   *Fix:* the board now syncs server data during render (the "derived state" pattern), the command palette unmounts when closed so its state resets on its own, and the sidebar badge reads a server-computed 2-day window instead of calling `Date.now()` during render.

## Validating API responses manually

```bash
# Health
curl http://localhost:5000/api/health

# Log in as the demo user and keep the token
TOKEN=$(curl -s localhost:5000/api/auth/login -H 'content-type: application/json' \
  -d '{"email":"demo@hiretrack.dev","password":"Demo1234"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).token')

# Validation error (400 with field details)
curl -s localhost:5000/api/applications -H "authorization: Bearer $TOKEN" \
  -H 'content-type: application/json' -d '{"company":"","salaryMin":100,"salaryMax":50}'

# Dashboard stats
curl -s localhost:5000/api/stats -H "authorization: Bearer $TOKEN"
```
