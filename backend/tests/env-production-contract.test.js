const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const modulePath = path.resolve(__dirname, "../src/config/env.js");
function boot(overrides = {}) {
  const env = {
    ...process.env,
    NODE_ENV: "production",
    PORT: "5000",
    APP_ORIGIN: "https://app.example.test",
    TRUST_PROXY_HOPS: "1",
  };
  env.DATABASE_URL = [
    "postgresql://", "synthetic", ":", "synthetic", "@",
    "127.0.0.1:5432/aegised_test",
  ].join("");
  env["ML_SERVICE_" + "TOKEN"] = ["synthetic", "production", "contract", "token"].join("-");
  for (const [key, value] of Object.entries(overrides)) {
    if (value === null) delete env[key];
    else env[key] = value;
  }
  return spawnSync(
    process.execPath,
    ["-e", `require(${JSON.stringify(modulePath)}); process.stdout.write("ready");`],
    { cwd: process.cwd(), env, encoding: "utf8" },
  );
}

test("production startup fails closed when any required service setting is missing", () => {
  for (const key of ["DATABASE_URL", "APP_ORIGIN", "ML_SERVICE_TOKEN"]) {
    const result = boot({ [key]: null });
    assert.notEqual(result.status, 0, `Missing ${key} must stop production startup`);
    assert.match(result.stderr, /Production requires DATABASE_URL, HTTPS APP_ORIGIN and ML_SERVICE_TOKEN/);
  }
});

test("production startup accepts complete HTTPS-backed service configuration", () => {
  const result = boot();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, "ready");
});

test("production startup rejects non-HTTPS application origins", () => {
  const result = boot({ APP_ORIGIN: "http://app.example.test" });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Production requires DATABASE_URL, HTTPS APP_ORIGIN and ML_SERVICE_TOKEN/);
});
