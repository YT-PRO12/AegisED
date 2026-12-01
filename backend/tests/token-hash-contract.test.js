const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { tokenHash } = require("../src/middleware/auth");

test("session token hashing is stable SHA-256 and never returns the token", () => {
  const token = "a".repeat(96);
  const expected = createHash("sha256").update(token).digest("hex");
  const digest = tokenHash(token);

  assert.equal(digest, expected);
  assert.match(digest, /^[a-f0-9]{64}$/);
  assert.notEqual(digest, token);
  assert.equal(tokenHash(token), digest);
});

test("different session tokens produce different persisted lookup keys", () => {
  assert.notEqual(tokenHash("a".repeat(96)), tokenHash("b".repeat(96)));
});
