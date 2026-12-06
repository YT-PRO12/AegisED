const { test } = require("node:test");
const assert = require("node:assert/strict");
const audit = require("../src/services/audit");

test("audit serialization failure prevents a partial database write", async () => {
  let queryCount = 0;
  const client = {
    query: async () => { queryCount += 1; },
  };
  const metadata = { event: "case.updated" };
  metadata.self = metadata;

  await assert.rejects(
    audit(client, { id: 1 }, "case.updated", "emergency_case", 8, metadata),
    TypeError,
  );
  assert.equal(queryCount, 0);
});
