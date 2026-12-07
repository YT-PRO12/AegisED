const { test } = require("node:test");
const assert = require("node:assert/strict");
const { ml } = require("../src/controllers/aiController");

test("AI transport returns parsed JSON for a successful service response", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    new Response(JSON.stringify({ modelVersion: "synthetic-v1", status: "ready" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    }),
  );

  const result = await ml("/model");
  assert.deepEqual(result, { modelVersion: "synthetic-v1", status: "ready" });
});

test("AI validation responses become safe client errors", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    new Response(JSON.stringify({ detail: "PRIVATE_MODEL_INPUT" }), {
      status: 422,
      headers: { "content-type": "application/json" },
    }),
  );

  await assert.rejects(ml("/predict", { age: 42 }), (error) => {
    assert.equal(error.status, 400);
    assert.equal(error.message, "The model cannot accept these inputs");
    assert.doesNotMatch(error.message, /PRIVATE_MODEL_INPUT/);
    return true;
  });
});

test("AI upstream failures and malformed success payloads fail closed", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    new Response("DATABASE_PASSWORD=private", { status: 503 }),
  );
  await assert.rejects(ml("/model"), (error) => {
    assert.equal(error.status, 503);
    assert.equal(error.message, "AI service is unavailable");
    assert.doesNotMatch(error.message, /DATABASE_PASSWORD|private/);
    return true;
  });

  t.mock.method(globalThis, "fetch", async () =>
    new Response("not-json", { status: 200 }),
  );
  await assert.rejects(ml("/model"), (error) => {
    assert.equal(error.status, 503);
    assert.match(error.message, /AI service is unavailable/);
    return true;
  });
});

test("AI network failures do not leak transport details to API callers", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    throw new Error("PRIVATE_HOSTNAME_AND_SOCKET_PATH");
  });

  await assert.rejects(ml("/knowledge", { question: "What is triage?" }), (error) => {
    assert.equal(error.status, 503);
    assert.match(error.message, /Workflow actions remain available/);
    assert.doesNotMatch(error.message, /PRIVATE_HOSTNAME|SOCKET_PATH/);
    return true;
  });
});
