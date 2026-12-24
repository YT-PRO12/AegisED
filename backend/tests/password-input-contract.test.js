const { test } = require("node:test");
const assert = require("node:assert/strict");
const password = require("../src/services/password");

test("hash rejects empty and non-string password values", async () => {
  for (const candidate of ["", null, undefined, 0, false, {}, []]) {
    await assert.rejects(
      password.hash(candidate),
      TypeError
    );
  }
});

test("verify rejects empty and non-string candidates without authenticating", async () => {
  const stored = await password.hash("valid-test-password");
  for (const candidate of ["", null, undefined, 0, false, {}, []]) {
    assert.equal(await password.verify(candidate, stored), false);
  }
});