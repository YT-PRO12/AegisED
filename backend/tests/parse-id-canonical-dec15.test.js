const { test } = require("node:test");
const assert = require("node:assert/strict");
const { parseId } = require("../src/middleware/validation");

test("parseId accepts the full positive PostgreSQL integer boundary", () => {
  assert.equal(parseId("1"), 1);
  assert.equal(parseId("2147483647"), 2147483647);
});

test("parseId rejects noncanonical, fractional and overflowing representations", () => {
  for (const value of ["01", "00", "+1", " 1", "1 ", "1.0", "1e2", "2147483648", "-1", "", ["1"]]) {
    assert.throws(() => parseId(value), error => error.status === 400);
  }
});