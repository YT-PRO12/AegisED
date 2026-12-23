const { test } = require("node:test");
const assert = require("node:assert/strict");
const password = require("../src/services/password");

test("password hashes use a 16-byte salt and 64-byte derived key", async () => {
  const stored = await password.hash("test-only-password");
  assert.match(stored, /^[a-f0-9]{32}:[a-f0-9]{128}$/);
  assert.equal(await password.verify("test-only-password", stored), true);
});