const { test } = require("node:test");
const assert = require("node:assert/strict");
const password = require("../src/services/password");

test("a valid stored hash accepts only the original password", async () => {
  const stored = await password.hash("synthetic-only-password");
  assert.equal(await password.verify("synthetic-only-password", stored), true);
  assert.equal(await password.verify("synthetic-only-passw0rd", stored), false);
  assert.equal(await password.verify("", stored), false);
});