const { test } = require("node:test");
const assert = require("node:assert/strict");
const pool = require("../src/config/db");
const crud = require("../src/services/crud");

test("priority sorting respects requested direction and uses a stable ID tie-break", async (t) => {
  const query = t.mock.method(pool, "query", async (sql) => {
    if (sql.startsWith("SELECT COUNT(*)")) return { rows: [{ count: "0" }] };
    return { rows: [] };
  });

  for (const order of ["asc", "desc"]) {
    await crud("patient").list(
      { query: { sort: "priority", order }, user: { role: "ADMIN" } },
      { json() {} },
    );

    const sql = query.mock.calls.at(-1).arguments[0];
    const direction = order.toUpperCase();
    assert.ok(
      sql.includes(
        `CASE p.priority WHEN 'Critical' THEN 1 WHEN 'Urgent' THEN 2 ELSE 3 END ${direction},p.id ${order}`,
      ),
      `priority sort should use ${order} order for both priority and tie-break`,
    );
  }
});
