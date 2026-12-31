const { test } = require("node:test");
const assert = require("node:assert/strict");
const pool = require("../src/config/db");
const env = require("../src/config/env");
const authController = require("../src/controllers/authController");

test("logout deletes the session and clears the same hardened cookie attributes", async (t) => {
  const tokenHash = "a".repeat(64);
  let queryArgs;
  const query = t.mock.method(pool, "query", async (...args) => {
    queryArgs = args;
    return { rowCount: 1, rows: [] };
  });
  let cleared;
  let payload;
  const response = {
    clearCookie: (name, options) => { cleared = { name, options }; },
    json: (value) => { payload = value; },
  };

  await authController.logout({ user: { token_hash: tokenHash } }, response);

  assert.equal(query.mock.callCount(), 1);
  assert.deepEqual(queryArgs, [
    "DELETE FROM sessions WHERE token_hash=$1",
    [tokenHash],
  ]);
  assert.deepEqual(cleared, {
    name: env.cookieName,
    options: {
      path: "/",
      secure: env.production,
      httpOnly: true,
      sameSite: "strict",
    },
  });
  assert.deepEqual(payload, { success: true, data: null });
});
