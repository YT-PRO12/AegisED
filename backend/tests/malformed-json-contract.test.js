const { test } = require("node:test");
const assert = require("node:assert/strict");
const { once } = require("node:events");
const app = require("../src/app");

test("malformed JSON returns a stable 400 without reflecting the rejected request body", async t => {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve());
    });
  });

  const secret = "SYNTHETIC-DO-NOT-REFLECT-7e3ac1";
  const response = await fetch("http://127.0.0.1:" + server.address().port + "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: '{"email":"test@example.com","password":"' + secret,
  });

  const body = await response.text();
  assert.equal(response.status, 400);
  assert.match(response.headers.get("x-request-id"), /^[0-9a-f-]{36}$/i);
  assert.match(body, /Invalid JSON request body/);
  assert.equal(body.includes(secret), false);
  assert.equal(body.includes("entity.parse.failed"), false);
});
