import { test as t } from "node:test";

import { z as e } from "zod";

function testMatchSchema(t, a, s, r) {
  const c = s.safeParse(a);
  c.success || (r || (r = "Schema 驗證失敗"), t.assert.fail(`${r}:\n${e.prettifyError(c.error)}`));
}

function testPartialMatchSchema(t, a, s, r) {
  testMatchSchema(t, a, e.deepPartial(s), r || "Partial Schema 驗證失敗");
}

function testAssertRegisterZod() {
  t.assert.register("matchSchema", function(t, e, a) {
    return testMatchSchema(this, t, e, a);
  }), t.assert.register("partialMatchSchema", function(t, e, a) {
    return testPartialMatchSchema(this, t, e, a);
  });
}

export { testAssertRegisterZod as default, testAssertRegisterZod, testMatchSchema, testPartialMatchSchema };
//# sourceMappingURL=index.esm.mjs.map
