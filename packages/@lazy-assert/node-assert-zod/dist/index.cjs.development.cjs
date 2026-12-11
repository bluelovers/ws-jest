'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var node_test = require('node:test');
var zod = require('zod');

function testMatchSchema(t, actual, schema, message) {
  const result = schema.safeParse(actual);
  if (!result.success) {
    message || (message = `Schema 驗證失敗`);
    t.assert.fail(`${message}:\n${zod.z.prettifyError(result.error)}`);
  }
}
function testPartialMatchSchema(t, actual, schema, message) {
  const partialSchema = zod.z.deepPartial(schema);
  testMatchSchema(t, actual, partialSchema, message || 'Partial Schema 驗證失敗');
}
function testAssertRegisterZod() {
  node_test.test.assert.register("matchSchema", function (actual, schema, message) {
    return testMatchSchema(this, actual, schema, message);
  });
  node_test.test.assert.register("partialMatchSchema", function (actual, schema, message) {
    return testPartialMatchSchema(this, actual, schema, message);
  });
}

exports.default = testAssertRegisterZod;
exports.testAssertRegisterZod = testAssertRegisterZod;
exports.testMatchSchema = testMatchSchema;
exports.testPartialMatchSchema = testPartialMatchSchema;
//# sourceMappingURL=index.cjs.development.cjs.map
