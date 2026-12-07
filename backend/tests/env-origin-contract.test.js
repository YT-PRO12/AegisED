const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const modulePath = path.resolve(__dirname, "../src/config/env.js");
const credentialOrigin = ["https", "://", "user", ":", "password", "@", "app.example.test"].join("");

function loadConfig(origin, nodeEnv = "test") {
  const env = {
    ...process.env,
    NODE_ENV: nodeEnv,
    APP_ORIGIN: origin,
    PORT: "5000",
    TRUST_PROXY_HOPS: "0",
  };
  env.DATABASE_URL = [
    "postgresql://", "synthetic", ":", "synthetic", "@",
    "127.0.0.1:5432/aegised_test",
  ].join("");
  env["ML_SERVICE_" + "TOKEN"] = ["synthetic", "test", "token"].join("-");
  return spawnSync(
    process.execPath,
    ["-e", `const value = require(${JSON.stringify(modulePath)}); process.stdout.write(value.origin);`],
    { cwd: process.cwd(), env, encoding: "utf8" },
  );
}

test("APP_ORIGIN accepts absolute web origins and canonicalizes a trailing slash", () => {
  for (const [input, expected] of [
    ["http://localhost:5173", "http://localhost:5173"],
    ["https://app.example.test", "https://app.example.test"],
    ["https://app.example.test/", "https://app.example.test"],
  ]) {
    const result = loadConfig(input);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, expected);
  }
});

test("APP_ORIGIN rejects path, query, fragment, credentials, and non-web schemes", () => {
  for (const origin of [
    "https://app.example.test/dashboard",
    "https://app.example.test?mode=unsafe",
    "https://app.example.test#fragment",
    credentialOrigin,
    "ftp://app.example.test",
    "not-an-origin",
  ]) {
    const result = loadConfig(origin);
    assert.notEqual(result.status, 0, `APP_ORIGIN=${origin} should fail startup`);
    assert.match(result.stderr, /APP_ORIGIN/);
  }
});

test("production startup requires a valid HTTPS origin", () => {
  const rejected = loadConfig("http://app.example.test", "production");
  assert.notEqual(rejected.status, 0);
  assert.match(rejected.stderr, /Production requires DATABASE_URL, HTTPS APP_ORIGIN and ML_SERVICE_TOKEN/);

  const accepted = loadConfig("https://app.example.test", "production");
  assert.equal(accepted.status, 0, accepted.stderr);
  assert.equal(accepted.stdout, "https://app.example.test");
});
