"use strict";

Object.defineProperty(exports, "__esModule", {
  value: !0
});

var t = require("node:test"), e = require("zod");

function testMatchSchema(t, s, a, r) {
  const c = a.safeParse(s);
  c.success || (r || (r = "Schema 驗證失敗"), t.assert.fail(`${r}:\n${e.z.prettifyError(c.error)}`));
}

function testPartialMatchSchema(t, s, a, r) {
  testMatchSchema(t, s, e.z.deepPartial(a), r || "Partial Schema 驗證失敗");
}

function testAssertRegisterZod() {
  t.test.assert.register("matchSchema", function(t, e, s) {
    return testMatchSchema(this, t, e, s);
  }), t.test.assert.register("partialMatchSchema", function(t, e, s) {
    return testPartialMatchSchema(this, t, e, s);
  });
}

exports.default = testAssertRegisterZod, exports.testAssertRegisterZod = testAssertRegisterZod, 
exports.testMatchSchema = testMatchSchema, exports.testPartialMatchSchema = testPartialMatchSchema;
//# sourceMappingURL=index.cjs.production.min.cjs.map
