const { test } = require("node:test");
const assert = require("node:assert/strict");
const password = require("../src/services/password");

test("malformed and truncated stored hashes never authenticate", async () => {
  for (const stored of ["", "salt:key", "g".repeat(32) + ":" + "0".repeat(128), "0".repeat(32) + ":" + "0".repeat(127), null, 7]) {
    assert.equal(await password.verify("synthetic-password", stored), false);
  }
});

test("non-string candidate passwords fail before hash comparison", async () => {
  for (const candidate of [null, undefined, 7, {}, ["password"]]) {
    assert.equal(await password.verify(candidate, "0".repeat(32) + ":" + "0".repeat(128)), false);
  }
});