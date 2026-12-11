'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var node_test = require('node:test');
var zod = require('zod');

/**
 * 完整欄位驗證：actual 所有欄位皆須符合 schema，失敗時呼叫 t.assert.fail 中止測試，錯誤訊息附格式化的 Zod 錯誤 (Zod Error)
 *
 * @param message - 驗證失敗時的前置訊息，未提供時使用預設文案
 * @example
 * ```ts
 * const ConfigSchema = z.object({ port: z.number() });
 * testMatchSchema(t, { port: 3000 }, ConfigSchema);
 * ```
 */
function testMatchSchema(t, actual, schema, message) {
  const result = schema.safeParse(actual);
  if (!result.success) {
    message || (message = `Schema validation failed`);
    t.assert.fail(`${message}:\n${zod.z.prettifyError(result.error)}`);
  }
}
/**
 * 部分欄位驗證：僅要求 actual 中實際出現的欄位符合 schema（支援巢狀物件）
 *
 * @param message - 驗證失敗時的前置訊息，未提供時使用預設文案
 * @example
 * ```ts
 * const ConfigSchema = z.object({ port: z.number(), server: z.object({ host: z.string() }) });
 * testPartialMatchSchema(t, { server: {} }, ConfigSchema);
 * ```
 */
function testPartialMatchSchema(t, actual, schema, message) {
  const partialSchema = zod.z.deepPartial(schema);
  testMatchSchema(t, actual, partialSchema, message || 'Partial schema validation failed');
}
/**
 * 以 deep-partial Schema 解析 (Parse) actual：僅要求實際出現的欄位符合 schema，失敗時拋出 ZodError
 *
 * @example
 * ```ts
 * const ConfigSchema = z.object({ port: z.number(), server: z.object({ host: z.string() }) });
 *
 * zodParseDeepPartial(ConfigSchema, { server: {} });
 * ```
 */
function zodParseDeepPartial(schema, actual) {
  return zod.z.deepPartial(schema).parse(actual);
}
/**
 * 以 deep-partial Schema 安全解析 (Safe Parse) actual：僅要求實際出現的欄位符合 schema，
 * 不拋出錯誤，改以回傳值表達成功與否，由呼叫端決定後續處理
 *
 * @example
 * ```ts
 * const ConfigSchema = z.object({ port: z.number(), server: z.object({ host: z.string() }) });
 *
 * const result = zodSafeParseDeepPartial(ConfigSchema, { server: {} });
 *
 * if (!result.success)
 * {
 * 	throw result.error;
 * }
 * ```
 */
function zodSafeParseDeepPartial(schema, actual) {
  return zod.z.deepPartial(schema).safeParse(actual);
}
/**
 * 將 matchSchema 與 partialMatchSchema 註冊 (Register) 至 node:test 的 test.assert；測試須於使用前呼叫
 *
 * @example
 * ```ts
 * import testAssertRegisterZod from "@lazy-assert/node-assert-zod";
 *
 * testAssertRegisterZod();
 * ```
 */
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
exports.zodParseDeepPartial = zodParseDeepPartial;
exports.zodSafeParseDeepPartial = zodSafeParseDeepPartial;
//# sourceMappingURL=index.cjs.development.cjs.map
