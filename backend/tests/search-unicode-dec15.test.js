const { test } = require("node:test");
const assert = require("node:assert/strict");
const { literalSearch } = require("../src/utils/search");

test("search escapes SQL LIKE metacharacters without changing Unicode text", () => {
  assert.equal(literalSearch("東京%_\\ward"), "%東京\\%\\_\\\\ward%");
  assert.equal(literalSearch("🚑 ICU"), "%🚑 ICU%");
});

test("empty search remains a match-all pattern and invalid types fail", () => {
  assert.equal(literalSearch(""), "%%");
  for (const value of [null, undefined, 7, {}, ["name"]]) {
    assert.throws(() => literalSearch(value), TypeError);
  }
});