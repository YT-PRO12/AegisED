const { test } = require("node:test");
const assert = require("node:assert/strict");
const audit = require("../src/services/audit");

test("audit redacts credential-like keys at every nesting level", async () => {
  let captured;
  const client = {
    query: async (sql, values) => { captured = { sql, values }; },
  };
  const metadata = {
    source: "emergency-workflow",
    changedFields: ["status", "bedId"],
    password_hash: "hash-must-not-be-logged",
    nested: {
      accessToken: "access-secret",
      authorization: "Bearer hidden",
      api_key: "provider-secret",
      events: [
        { csrf_token: "csrf-secret", note: "reviewed" },
        { refresh_token: "refresh-secret", otp: "123456" },
      ],
    },
  };
  const original = structuredClone(metadata);

  await audit(client, { id: 7 }, "case.updated", "emergency_case", 42, metadata);

  assert.match(captured.sql, /INSERT INTO audit_logs/);
  assert.deepEqual(captured.values.slice(0, 4), [
    7, "case.updated", "emergency_case", 42,
  ]);
  assert.deepEqual(JSON.parse(captured.values[4]), {
    source: "emergency-workflow",
    changedFields: ["status", "bedId"],
    password_hash: "[REDACTED]",
    nested: {
      accessToken: "[REDACTED]",
      authorization: "[REDACTED]",
      api_key: "[REDACTED]",
      events: [
        { csrf_token: "[REDACTED]", note: "reviewed" },
        { refresh_token: "[REDACTED]", otp: "[REDACTED]" },
      ],
    },
  });
  assert.deepEqual(metadata, original, "audit serialization must not mutate its input");
});

test("audit preserves harmless keys whose names contain unrelated words", async () => {
  let values;
  const client = { query: async (_sql, params) => { values = params; } };

  await audit(client, null, "prediction.created", "prediction", 8, {
    tokenCount: 24,
    sessionDurationSeconds: 12,
    source: "model-v2",
  });

  assert.deepEqual(JSON.parse(values[4]), {
    tokenCount: "[REDACTED]",
    sessionDurationSeconds: 12,
    source: "model-v2",
  });
});

test("circular metadata is rejected before the audit INSERT", async () => {
  let queryCount = 0;
  const client = { query: async () => { queryCount += 1; } };
  const metadata = { event: "case.updated" };
  metadata.self = metadata;

  await assert.rejects(
    audit(client, { id: 1 }, "case.updated", "emergency_case", 8, metadata),
    TypeError,
  );
  assert.equal(queryCount, 0);
});