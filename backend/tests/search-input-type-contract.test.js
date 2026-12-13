const { test } = require("node:test");
const assert = require("node:assert/strict");
const { literalSearch } = require("../src/utils/search");

test("search accepts empty and Unicode string values without rewriting them", () => {
  assert.equal(literalSearch(""), "%%");
  assert.equal(literalSearch("ward 東京"), "%ward 東京%");
});

test("search rejects non-string inputs with a stable type error", () => {
  for (const value of [null, undefined, 0, false, {}, []]) {
    assert.throws(() => literalSearch(value), {
      name: "TypeError",
      message: "Search value must be a string",
    });
  }
});
