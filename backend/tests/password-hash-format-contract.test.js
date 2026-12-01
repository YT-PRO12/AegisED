const { test } = require("node:test");
const assert = require("node:assert/strict");
const password = require("../src/services/password");

test("password hashes contain a fresh salt and fixed-length derived key", async () => {
  const value = "Synthetic password for format coverage";
  const first = await password.hash(value);
  const second = await password.hash(value);

  assert.match(first, /^[a-f0-9]{32}:[a-f0-9]{128}$/);
  assert.match(second, /^[a-f0-9]{32}:[a-f0-9]{128}$/);
  assert.notEqual(first.split(":")[0], second.split(":")[0]);
  assert.notEqual(first, value);
  assert.equal(await password.verify(value, first), true);
  assert.equal(await password.verify(value, second), true);
});
