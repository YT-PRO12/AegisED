const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const pool = require("../src/config/db");
const app = require("../src/app");

test("readiness fails closed with a sanitized response while liveness stays healthy", async t => {
  const privateFailure = new Error("connection string postgresql://private-user:private-password@db.internal");
  privateFailure.code = "ECONNREFUSED";
  const query = t.mock.method(pool, "query", async statement => {
    assert.equal(statement, "SELECT 1");
    throw privateFailure;
  });

  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const base = "http://127.0.0.1:" + server.address().port;

    const health = await fetch(base + "/api/health");
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), {
      success: true,
      data: { service: "AegisED-api", status: "ok" },
    });

    const readiness = await fetch(base + "/api/ready");
    assert.equal(readiness.status, 503);
    assert.equal(readiness.headers.get("cache-control"), "no-store");
    assert.match(readiness.headers.get("x-request-id"), /^[0-9a-f-]{36}$/i);
    assert.deepEqual(await readiness.json(), {
      success: false,
      message: "Database unavailable",
    });
    assert.equal(query.mock.callCount(), 1);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve());
    });
  }
});
