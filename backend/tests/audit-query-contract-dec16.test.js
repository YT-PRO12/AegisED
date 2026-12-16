const { test } = require("node:test");
const assert = require("node:assert/strict");
const { auditQuery } = require("../src/middleware/validation");

test("audit pagination accepts its maximum safe page and applies defaults", () => {
  const maxPage = Math.floor(2147483647 / 30) + 1;
  assert.deepEqual(auditQuery.parse({}), { page: 1, action: "" });
  assert.deepEqual(auditQuery.parse({ page: String(maxPage), action: "PATIENT_UPDATED" }), {
    page: maxPage,
    action: "PATIENT_UPDATED",
  });
});

test("audit pagination rejects ambiguous numeric forms and overlong actions", () => {
  for (const page of ["0", "-1", "01", "1.0", "1e2", "0x10", true, ["1"]]) {
    assert.equal(auditQuery.safeParse({ page }).success, false);
  }
  assert.equal(auditQuery.safeParse({ action: "x".repeat(81) }).success, false);
});