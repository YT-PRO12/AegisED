const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const modulePath = path.resolve(__dirname, "../src/config/env.js");
function loadConfig(hops) {
  const env = {
    ...process.env,
    NODE_ENV: "test",
    APP_ORIGIN: "http://localhost:5173",
    PORT: "5000",
    TRUST_PROXY_HOPS: String(hops),
  };
  return spawnSync(
    process.execPath,
    ["-e", `const value = require(${JSON.stringify(modulePath)}); process.stdout.write(String(value.trustProxyHops));`],
    { cwd: process.cwd(), env, encoding: "utf8" },
  );
}

test("TRUST_PROXY_HOPS accepts bounded nonnegative integer hop counts", () => {
  for (const hops of [0, 1, 2, 32]) {
    const result = loadConfig(hops);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, String(hops));
  }
});

test("TRUST_PROXY_HOPS rejects malformed and unbounded values", () => {
  for (const hops of ["-1", "1.5", "33", "NaN", "Infinity", "many"]) {
    const result = loadConfig(hops);
    assert.notEqual(result.status, 0, `TRUST_PROXY_HOPS=${hops} should fail startup`);
    assert.match(result.stderr, /TRUST_PROXY_HOPS must be an integer from 0 to 32/);
  }
});
