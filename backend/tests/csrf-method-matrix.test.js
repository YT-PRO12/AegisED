const { test } = require("node:test");
const assert = require("node:assert/strict");
const pool = require("../src/config/db");
const env = require("../src/config/env");
const { authenticate } = require("../src/middleware/auth");

test("safe methods do not require a CSRF header", async (t) => {
  t.mock.method(pool, "query", async () => ({
    rowCount: 1,
    rows: [{ id: 1, role: "NURSE", csrf_token: "b".repeat(64) }],
  }));

  for (const method of ["GET", "HEAD", "OPTIONS"]) {
    let continued = false;
    await authenticate(
      { method, cookies: { [env.cookieName]: "a".repeat(96) } },
      {},
      () => { continued = true; },
    );
    assert.equal(continued, true, method + " should remain read-only");
  }
});

test("state-changing methods require the exact stored CSRF token", async (t) => {
  const stored = "b".repeat(64);
  t.mock.method(pool, "query", async () => ({
    rowCount: 1,
    rows: [{ id: 1, role: "NURSE", csrf_token: stored }],
  }));

  for (const method of ["POST", "PUT", "PATCH", "DELETE"]) {
    const req = {
      method,
      cookies: { [env.cookieName]: "a".repeat(96) },
      get: () => undefined,
    };
    await assert.rejects(
      authenticate(req, {}, () => assert.fail("Missing CSRF must not continue")),
      (error) => error.status === 403,
      method + " must reject a missing CSRF header",
    );
    req.get = () => stored;
    let continued = false;
    await authenticate(req, {}, () => { continued = true; });
    assert.equal(continued, true, method + " should accept its matching token");
  }
});
