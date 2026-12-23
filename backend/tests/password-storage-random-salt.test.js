const { test } = require("node:test");
const assert = require("node:assert/strict");
const password = require("../src/services/password");

test("hashing the same password twice produces independent salts", async () => {
  const first = await password.hash("test-only-password");
  const second = await password.hash("test-only-password");
  assert.notEqual(first.split(":")[0], second.split(":")[0]);
  assert.notEqual(first, second);
  assert.equal(await password.verify("test-only-password", first), true);
  assert.equal(await password.verify("test-only-password", second), true);
});