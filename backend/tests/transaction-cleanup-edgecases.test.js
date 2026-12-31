const { test } = require("node:test");
const assert = require("node:assert/strict");
const transaction = require("../src/services/transaction");
const pool = require("../src/config/db");

test("transaction discards a client when BEGIN and rollback both fail", async (t) => {
  const calls = [];
  const beginError = new Error("synthetic begin failure");
  const rollbackError = new Error("synthetic rollback failure");
  const client = {
    query: async (sql) => {
      calls.push(sql);
      if (sql === "BEGIN") throw beginError;
      if (sql === "ROLLBACK") throw rollbackError;
    },
    release: (error) => {
      assert.equal(error, rollbackError);
      calls.push("RELEASE");
    },
  };
  const restore = t.mock.method(pool, "connect", async () => client);
  try {
    await assert.rejects(
      transaction(async () => assert.fail("work must not run")),
      (error) => error === beginError,
    );
    assert.deepEqual(calls, ["BEGIN", "ROLLBACK", "RELEASE"]);
  } finally {
    restore.mock.restore();
  }
});

test("transaction preserves an undefined work rejection when release also fails", async (t) => {
  const calls = [];
  const releaseError = new Error("synthetic release failure");
  const client = {
    query: async (sql) => { calls.push(sql); },
    release: () => { calls.push("RELEASE"); throw releaseError; },
  };
  const restore = t.mock.method(pool, "connect", async () => client);
  try {
    await assert.rejects(
      transaction(async () => { throw undefined; }),
      (error) => error === undefined,
    );
    assert.deepEqual(calls, ["BEGIN", "ROLLBACK", "RELEASE"]);
  } finally {
    restore.mock.restore();
  }
});
