const { test } = require("node:test");
const assert = require("node:assert/strict");
const pool = require("../src/config/db");
const env = require("../src/config/env");
const { authenticate, tokenHash } = require("../src/middleware/auth");

test("authentication queries sessions by digest and enforces active unexpired users", async (t) => {
  const token = "a".repeat(96);
  let sql;
  let parameters;
  t.mock.method(pool, "query", async (query, values) => {
    sql = query;
    parameters = values;
    return {
      rowCount: 1,
      rows: [{
        id: 7,
        role: "NURSE",
        csrf_token: "b".repeat(64),
        token_hash: tokenHash(token),
      }],
    };
  });

  let continued = false;
  await authenticate({
    method: "GET",
    cookies: { [env.cookieName]: token },
  }, {}, () => { continued = true; });

  assert.equal(continued, true);
  assert.match(sql, /s\.token_hash=\$1/);
  assert.match(sql, /s\.expires_at>NOW\(\)/);
  assert.match(sql, /u\.active/);
  assert.deepEqual(parameters, [tokenHash(token)]);
  assert.notEqual(parameters[0], token);
});
