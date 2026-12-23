const { test } = require("node:test");
const assert = require("node:assert/strict");
const password = require("../src/services/password");

test("non-string password candidates are rejected without throwing", async () => {
  const stored = await password.hash("test-only-password");
  for (const candidate of [null, undefined, 0, false, {}, []]) {
    assert.equal(await password.verify(candidate, stored), false);
  }
});