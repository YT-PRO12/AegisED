const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const modulePath = path.resolve(__dirname, "../src/config/env.js");
function loadConfig(port) {
  const env = {
    ...process.env,
    NODE_ENV: "test",
    APP_ORIGIN: "http://localhost:5173",
    PORT: String(port),
    TRUST_PROXY_HOPS: "0",
  };
  return spawnSync(
    process.execPath,
    ["-e", `const value = require(${JSON.stringify(modulePath)}); process.stdout.write(String(value.port));`],
    { cwd: process.cwd(), env, encoding: "utf8" },
  );
}

test("PORT accepts the complete supported TCP port range", () => {
  for (const port of [1, 5000, 65535]) {
    const result = loadConfig(port);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, String(port));
  }
});

test("PORT rejects values that could silently select an unintended listener", () => {
  for (const port of ["0", "-1", "65536", "1.5", "NaN", "Infinity", "many"]) {
    const result = loadConfig(port);
    assert.notEqual(result.status, 0, `PORT=${port} should fail startup`);
    assert.match(result.stderr, /PORT must be an integer from 1 to 65535/);
  }
});
