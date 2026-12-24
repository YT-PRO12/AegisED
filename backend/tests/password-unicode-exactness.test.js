const { test } = require("node:test");
const assert = require("node:assert/strict");
const password = require("../src/services/password");

test("password hashing preserves Unicode and whitespace exactly", async () => {
  const original = "  नमस्ते 🔐 password  ";
  const stored = await password.hash(original);

  assert.equal(await password.verify(original, stored), true);
  assert.equal(await password.verify(original.trim(), stored), false);
  assert.equal(await password.verify("नमस्ते 🔐 password", stored), false);
});