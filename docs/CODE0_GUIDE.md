# Code0 activity guide for HireTrack

The assignment asks you to use the **Code0 VS Code extension** for 3 to 5 development activities and to describe each one honestly: how Code0 helped, what you checked yourself, and what came out of it. This guide gives you 5 activities tied to real parts of HireTrack. Each has a prompt you can paste into Code0, a list of things to check, and a notes template to fill in as you go.

Allow about 30 to 45 minutes for all five. Do at least three.

## Before you start

1. Install Code0 from the [VS Code Marketplace](https://marketplace.visualstudio.com/items?itemName=frigga.code0). VS Code will also suggest it when you open the project, because it's listed in `.vscode/extensions.json`.
2. Get the app running (see the README): `npm run install:all`, `npm run db:up`, `npm run seed`, `npm run dev`.
3. Create a branch so your Code0 changes are easy to review: `git checkout -b code0-activities`.
4. **Collect evidence as you go.** Take a screenshot of each Code0 conversation and save it in `docs/code0/` (for example `docs/code0/1-aggregation.png`). Reviewers like seeing the real interaction, and you'll use the screenshots to write the README section.
5. Don't accept any suggestion without reading it first. Writing down what you rejected or changed is worth as much as writing down what you accepted.

---

## Activity 1: Understand the dashboard aggregation (application understanding)

**File:** `server/src/services/stats.service.js`

**Prompt to paste into Code0** (select the whole `getDashboardStats` function first):

> Explain this MongoDB aggregation step by step. What does `$addFields` compute in `reached` and `firstResponseAt`? What does each `$facet` branch return? Why does the code use `$facet` instead of several separate queries? Are there any edge cases where the response rate or average response time could be wrong?

**Check it yourself:**
- Log in as the demo user, open the dashboard and write down the response rate and interview rate.
- Open MongoDB Compass (or `mongosh`) and count by hand: how many applications have a `history` entry with `interview`, `offer` or `rejected`, out of those that reached `applied`? Does it match?
- Run `npm test --prefix server -- stats`. The test "computes counts, funnel and rates from status history" builds a small dataset with known answers. Read it and check that Code0's explanation agrees with it.
- If Code0 points out an edge case, decide whether it's real. For example: what happens to `avgResponseDays` if `appliedAt` is later than the first response date?

**Notes:**
- What Code0 explained or suggested: …
- Anything it got wrong or left unclear: …
- What I checked myself, and the result: …
- Outcome (what I now understand, or what I changed): …

---

## Activity 2: Refactor the drag-over logic (component development and refactoring)

**File:** `client/src/components/board/KanbanBoard.jsx` (`handleDragOver`)

**Prompt to paste into Code0** (select `handleDragOver`):

> Refactor the state update inside this `handleDragOver` function into a pure helper function `moveAcrossColumns(columns, activeId, from, to, overId, isBelow)` in `client/src/hooks/useApplications.js`, next to the existing `moveCard` helper. Keep the behaviour exactly the same. Then write Vitest unit tests for the new helper in the style of `client/src/hooks/moveCard.test.js`.

**Check it yourself:**
- Read the diff before accepting. The helper must be pure: it returns new objects and never mutates `columns`.
- Run `npm test --prefix client`. All tests, old and new, must pass.
- Drag cards in the browser: between columns, to the top and bottom of a column, and into an empty column. Behaviour should be identical to before.
- Run `npm run lint --prefix client`.

**Notes:**
- What Code0 suggested: …
- What I changed or rejected, and why: …
- What I checked myself, and the result: …
- Outcome: …

---

## Activity 3: Add a validation rule (API creation and validation)

**Goal:** an application's "Date applied" must not be in the future.

**Files:** `server/src/validators/application.schema.js`, `client/src/components/applications/applicationSchema.js`, `server/tests/applications.test.js`

**Prompt to paste into Code0:**

> In this MERN project, add a validation rule that `appliedAt` cannot be a future date. Enforce it on the server in `server/src/validators/application.schema.js` for both create and update, using Zod, with the message "Applied date can't be in the future" on the `appliedAt` field. Add the same rule to the client form schema in `client/src/components/applications/applicationSchema.js`. Then add a Supertest test in `server/tests/applications.test.js` that checks the API returns 400 with that field error.

**Check it yourself:**
- Run `npm test --prefix server`. The new test must pass, and so must all the old ones.
- Confirm the new test really protects the rule: temporarily remove the rule, run the test and watch it fail, then put the rule back.
- In the browser, open "New application", pick tomorrow's date and submit. The error should appear under the date field.
- With curl or Postman, send `{"company":"X","position":"Y","appliedAt":"2099-01-01"}` to `POST /api/applications` and confirm you get a 400 with `field: "appliedAt"`.
- Edge case: is today's date still accepted? Think about time zones. A user ahead of UTC might pick today's date, which the server sees as "tomorrow".

**Notes:**
- What Code0 generated: …
- Problems I found in its code (if any): …
- What I checked myself, and the result: …
- Outcome: …

---

## Activity 4: Debug a failing test (debugging)

This replays a real bug found during development, so you can see how Code0 handles debugging.

**Set it up:** in `server/src/controllers/application.controller.js`, find this line in `moveApplication`:

```js
if (updates.length) await Application.bulkWrite(updates, { timestamps: false });
```

Temporarily change it to `await Application.bulkWrite(updates);` and run `npm test --prefix server`. The test "does not touch updatedAt of cards that were only renumbered" will fail.

**Prompt to paste into Code0** (paste the test failure output as well):

> This Vitest/Supertest test is failing after I changed a line in `moveApplication`. Here is the failure output: [paste]. Explain why reordering one card changes the `updatedAt` of the other cards in the column, why that is a problem for the user (look at the "Recently updated" list on the dashboard), and how to fix it.

**Check it yourself:**
- Does Code0 point to Mongoose timestamps being applied by `bulkWrite`? If it suggests a different fix, try it and see whether the test passes.
- Apply the fix, run the tests again and confirm everything passes.
- In the browser, drag a card and check that only that card shows "a few seconds ago" under "Recently updated" on the dashboard.

**Notes:**
- Code0's diagnosis: …
- Was it right first time? What follow-up did I need? …
- What I checked myself, and the result: …
- Outcome: …

---

## Activity 5: Generate API tests for an untested area (testing)

**Gap:** the profile update route (`PATCH /api/auth/me`) has only one happy-path test. Its validation isn't tested.

**Prompt to paste into Code0** (open `server/tests/auth.test.js` and `server/src/validators/auth.schema.js`):

> Write additional Vitest + Supertest tests for `PATCH /api/auth/me` in `server/tests/auth.test.js`, following the existing style and the `registerUser` helper in `tests/helpers.js`. Cover: weeklyGoal of 0 and 101 is rejected with 400; a non-numeric weeklyGoal is rejected; an empty body returns 400 "Nothing to update"; a name is trimmed; email and password cannot be changed through this route; and the route returns 401 without a token.

**Check it yourself:**
- Run the new tests. If one fails, decide whether the **test** is wrong or the **app** is wrong. (Hint: look at what `updateProfileSchema` does with unknown keys such as `email`. Is it rejected or silently ignored? Which behaviour do you want?)
- For at least one test, break the code it protects (for example change `.max(100)` to `.max(1000)`) and confirm the test catches it.
- Check that the tests don't depend on each other's data.

**Notes:**
- Tests Code0 generated: …
- Any wrong assertions I corrected: …
- Did it uncover real behaviour I should change? …
- Outcome (number of tests added, bugs found): …

---

## After you finish

1. Run everything one last time: `npm test`, `npm run lint`, `npm run build`.
2. Commit your changes on the branch and merge them.
3. Send your filled-in notes (rough is fine) and screenshots. They'll be turned into the "AI development experience" section of the README, written from what actually happened.
