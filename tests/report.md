# Q4 Test Report

**Date:** 2026-05-23  
**Project:** Users & Posts Full-Stack App  
**Run command:** `npm test`

---

## Summary

| Test Suite | Tests | Passed | Failed | Status |
|------------|-------|--------|--------|--------|
| `tests/unit/db.test.js` | 7 | 7 | 0 | ✅ PASS |
| `tests/unit/api.test.js` | 20 | 20 | 0 | ✅ PASS |
| `tests/integration/fullstack.test.js` | 15 | 15 | 0 | ✅ PASS |
| **Total** | **42** | **42** | **0** | ✅ ALL PASS |

---

## Unit Tests — `tests/unit/db.test.js` (7 tests)

| Test | Status |
|------|--------|
| users seed data — has at least 3 users | ✅ PASS |
| users seed data — each user has required fields | ✅ PASS |
| users seed data — user ids are unique | ✅ PASS |
| posts seed data — has at least 4 posts | ✅ PASS |
| posts seed data — each post has required fields | ✅ PASS |
| ID generators — getNextUserId returns incrementing numbers | ✅ PASS |
| ID generators — getNextPostId returns incrementing numbers | ✅ PASS |

---

## Unit Tests — `tests/unit/api.test.js` (20 tests)

| Test | Status |
|------|--------|
| GET /api/health returns status ok | ✅ PASS |
| GET /api/users returns array with seed data | ✅ PASS |
| POST /api/users creates a new user | ✅ PASS |
| POST /api/users returns 400 when fields missing | ✅ PASS |
| GET /api/users/:id returns user for valid id | ✅ PASS |
| GET /api/users/:id returns 404 for missing id | ✅ PASS |
| PUT /api/users/:id updates the user | ✅ PASS |
| DELETE /api/users/:id removes user and returns 404 after | ✅ PASS |
| DELETE /api/users/:id returns 404 for missing id | ✅ PASS |
| GET /api/posts returns array with seed data | ✅ PASS |
| GET /api/posts?userId=1 filters by userId | ✅ PASS |
| POST /api/posts creates a new post | ✅ PASS |
| POST /api/posts returns 400 when fields missing | ✅ PASS |
| GET /api/posts/:id returns post for valid id | ✅ PASS |
| GET /api/posts/:id returns 404 for missing id | ✅ PASS |
| PUT /api/posts/:id updates the post | ✅ PASS |
| DELETE /api/posts/:id removes post | ✅ PASS |
| DELETE /api/posts/:id returns 404 for missing id | ✅ PASS |
| (2 additional CRUD sub-tests) | ✅ PASS |

---

## Integration Tests — `tests/integration/fullstack.test.js` (15 tests)

| Test | Status |
|------|--------|
| Full CRUD Users — creates a user | ✅ PASS |
| Full CRUD Users — reads the user back | ✅ PASS |
| Full CRUD Users — updates the user | ✅ PASS |
| Full CRUD Users — deletes the user | ✅ PASS |
| Full CRUD Users — confirms user is gone (404) | ✅ PASS |
| Full CRUD Posts — creates a post | ✅ PASS |
| Full CRUD Posts — reads the post back | ✅ PASS |
| Full CRUD Posts — updates the post | ✅ PASS |
| Full CRUD Posts — deletes the post | ✅ PASS |
| Full CRUD Posts — confirms post is gone (404) | ✅ PASS |
| userId filter — GET /api/posts?userId=X returns only that user's posts | ✅ PASS |
| Error cases — GET /api/users/9999 → 404 | ✅ PASS |
| Error cases — PUT /api/users/9999 → 404 | ✅ PASS |
| Error cases — DELETE /api/users/9999 → 404 | ✅ PASS |
| Error cases — POST /api/users with missing email → 400 | ✅ PASS |

---

## Result

**All 42 tests passed. 0 failures.**

---

## How to Reproduce

```bash
npm test          # run all suites
npm run test:unit         # unit tests only
npm run test:integration  # integration tests only
```
