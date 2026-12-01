const { test } = require("node:test");
const assert = require("node:assert/strict");
const { allow } = require("../src/middleware/auth");

test("role middleware denies missing and unlisted identities", () => {
  const middleware = allow("ADMIN", "NURSE");
  for (const req of [{}, { user: null }, { user: {} }, { user: { role: "DOCTOR" } }]) {
    let continued = false;
    assert.throws(
      () => middleware(req, {}, () => { continued = true; }),
      (error) => error.status === 403,
    );
    assert.equal(continued, false);
  }
});

test("role middleware continues only for an explicitly allowed role", () => {
  for (const role of ["ADMIN", "NURSE"]) {
    let calls = 0;
    allow("ADMIN", "NURSE")({ user: { role } }, {}, () => { calls += 1; });
    assert.equal(calls, 1);
  }
});
