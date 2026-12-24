const { scrypt, randomBytes, timingSafeEqual } = require("node:crypto");
const derive = require("node:util").promisify(scrypt);
async function hash(password) {
  if (typeof password !== "string" || password.length === 0) {
    throw new TypeError("Password must be a non-empty string");
  }
  const salt = randomBytes(16).toString("hex");
  const key = await derive(password, salt, 64, {
    N: 32768,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
  });
  return `${salt}:${key.toString("hex")}`;
}
async function verify(password, stored) {
  if (typeof password !== "string" || password.length === 0) return false;
  const valid =
    typeof stored === "string" &&
    /^[a-f0-9]{32}:[a-f0-9]{128}(?![\s\S])/.test(stored);
  const [salt, key] = valid
    ? stored.split(":")
    : ["0".repeat(32), "0".repeat(128)];
  const candidate = await derive(password, salt, 64, {
    N: 32768,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024,
  });
  return (
    valid && timingSafeEqual(Buffer.from(key, "hex"), candidate)
  );
}
module.exports = { hash, verify };
