"use strict";

Object.defineProperty(exports, "__esModule", {
  value: !0
});

var e = require("node:test"), t = require("zod");

function testMatchSchema(e, a, r, s) {
  const i = r.safeParse(a);
  i.success || (s || (s = "Schema validation failed"), e.assert.fail(`${s}:\n${t.z.prettifyError(i.error)}`));
}

function testPartialMatchSchema(e, a, r, s) {
  testMatchSchema(e, a, t.z.deepPartial(r), s || "Partial schema validation failed");
}

function testAssertRegisterZod() {
  e.test.assert.register("matchSchema", function(e, t, a) {
    return testMatchSchema(this, e, t, a);
  }), e.test.assert.register("partialMatchSchema", function(e, t, a) {
    return testPartialMatchSchema(this, e, t, a);
  });
}

exports.default = testAssertRegisterZod, exports.testAssertRegisterZod = testAssertRegisterZod, 
exports.testMatchSchema = testMatchSchema, exports.testPartialMatchSchema = testPartialMatchSchema, 
exports.zodParseDeepPartial = function zodParseDeepPartial(e, a) {
  return t.z.deepPartial(e).parse(a);
}, exports.zodSafeParseDeepPartial = function zodSafeParseDeepPartial(e, a) {
  return t.z.deepPartial(e).safeParse(a);
};
//# sourceMappingURL=index.cjs.production.min.cjs.map
