const { test } = require("node:test");
const assert = require("node:assert/strict");
const { AppError, assert: assertCondition } = require("../src/utils/errors");

test("AppError preserves HTTP status and standard Error identity", () => {
  const error = new AppError(409, "Resource already allocated");
  assert.ok(error instanceof Error);
  assert.equal(error.name, "Error");
  assert.equal(error.status, 409);
  assert.equal(error.message, "Resource already allocated");
});

test("assert helper throws only when its condition is false", () => {
  assert.equal(assertCondition(true, 400, "Invalid request"), undefined);
  assert.throws(
    () => assertCondition(false, 403, "Access denied"),
    error => error instanceof AppError && error.status === 403 && error.message === "Access denied",
  );
});