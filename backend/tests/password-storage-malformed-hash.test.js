const { test } = require("node:test");
const assert = require("node:assert/strict");
const password = require("../src/services/password");

test("malformed stored hashes never authenticate a candidate", async () => {
  for (const stored of ["", "not-a-hash", "a:b", "0".repeat(32) + ":" + "0".repeat(127), "a".repeat(32) + ":" + "b".repeat(128) + ":extra"]) {
    assert.equal(await password.verify("candidate-password", stored), false);
  }
});