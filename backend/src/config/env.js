require("dotenv").config({ quiet: true });

const production = process.env.NODE_ENV === "production";
const rawOrigin = process.env.APP_ORIGIN || "http://localhost:5173";
let parsedOrigin;
try {
  parsedOrigin = new URL(rawOrigin);
} catch {
  throw new Error("APP_ORIGIN must be an absolute HTTP(S) origin");
}
if (
  !["http:", "https:"].includes(parsedOrigin.protocol) ||
  parsedOrigin.username ||
  parsedOrigin.password ||
  parsedOrigin.pathname !== "/" ||
  parsedOrigin.search ||
  parsedOrigin.hash
) {
  throw new Error(
    "APP_ORIGIN must not contain credentials, a path, a query, or a fragment",
  );
}
const origin = parsedOrigin.origin;

const port = Number(process.env.PORT || 5000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer from 1 to 65535");
}
const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS || 0);
if (
  !Number.isInteger(trustProxyHops) ||
  trustProxyHops < 0 ||
  trustProxyHops > 32
) {
  throw new Error("TRUST_PROXY_HOPS must be an integer from 0 to 32");
}

if (
  production &&
  (!process.env.DATABASE_URL ||
    !process.env.APP_ORIGIN ||
    parsedOrigin.protocol !== "https:" ||
    !process.env.ML_SERVICE_TOKEN)
) {
  throw new Error(
    "Production requires DATABASE_URL, HTTPS APP_ORIGIN and ML_SERVICE_TOKEN",
  );
}
module.exports = {
  production,
  origin,
  port,
  trustProxyHops,
  mlUrl: process.env.ML_SERVICE_URL || "http://127.0.0.1:8000",
  mlToken: process.env.ML_SERVICE_TOKEN || "",
  cookieName: production ? "__Host-AegisED" : "AegisED_session",
};
