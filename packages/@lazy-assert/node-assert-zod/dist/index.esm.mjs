import { test as t } from "node:test";

import { z as e } from "zod";

function testMatchSchema(t, a, r, s) {
  const i = r.safeParse(a);
  i.success || (s || (s = "Schema validation failed"), t.assert.fail(`${s}:\n${e.prettifyError(i.error)}`));
}

function testPartialMatchSchema(t, a, r, s) {
  testMatchSchema(t, a, e.deepPartial(r), s || "Partial schema validation failed");
}

function zodParseDeepPartial(t, a) {
  return e.deepPartial(t).parse(a);
}

function zodSafeParseDeepPartial(t, a) {
  return e.deepPartial(t).safeParse(a);
}

function testAssertRegisterZod() {
  t.assert.register("matchSchema", function(t, e, a) {
    return testMatchSchema(this, t, e, a);
  }), t.assert.register("partialMatchSchema", function(t, e, a) {
    return testPartialMatchSchema(this, t, e, a);
  });
}

export { testAssertRegisterZod as default, testAssertRegisterZod, testMatchSchema, testPartialMatchSchema, zodParseDeepPartial, zodSafeParseDeepPartial };
//# sourceMappingURL=index.esm.mjs.map
