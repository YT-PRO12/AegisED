const { test } = require("node:test");
const assert = require("node:assert/strict");
const audit = require("../src/services/audit");

test("audit writes parameterized values and serializes structured metadata", async () => {
  const calls = [];
  const client = {
    query: async (sql, values) => calls.push({ sql, values }),
  };
  const metadata = { source: "workflow", changedFields: ["status", "bedId"] };

  await audit(client, { id: 17 }, "case.updated", "emergency_case", 42, metadata);

  assert.equal(calls.length, 1);
  assert.match(calls[0].sql, /VALUES\(\$1,\$2,\$3,\$4,\$5\)/);
  assert.deepEqual(calls[0].values, [
    17,
    "case.updated",
    "emergency_case",
    42,
    JSON.stringify(metadata),
  ]);
  assert.equal(calls[0].sql.includes("case.updated"), false);
});

test("audit supports anonymous actors and omitted entity identifiers", async () => {
  let captured;
  const client = {
    query: async (sql, values) => { captured = { sql, values }; },
  };

  await audit(client, null, "system.reconciled", "resource");

  assert.deepEqual(captured.values, [
    null,
    "system.reconciled",
    "resource",
    null,
    "{}",
  ]);
});
