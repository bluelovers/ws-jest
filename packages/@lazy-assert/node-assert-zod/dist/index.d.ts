import { TestContext } from 'node:test';
import { ITSDeepPartial } from 'ts-type';
import { z } from 'zod';

/**
 * zod 僅公開 deepPartial 函式、未匯出 DeepPartial 型別，故由函式簽章 (Signature) 以條件型別 (Conditional Type) 推導 deep-partial Schema 的回傳型別
 */
export type IZodDeepPartialSchema<T extends z.ZodType> = typeof z.deepPartial extends (schema: T) => infer R ? R : never;
/**
 * Schema 推導型別 (Inferred Type) 的 partial 形態：淺層 Partial，或全欄位深層轉為 optional 的 Deep Partial
 */
export type IZodTypeInferPartial<T extends z.ZodType> = Partial<z.infer<T>> | Partial<ITSDeepPartial<z.infer<T>>>;
/**
 * 斷言函式 actual 參數可接受的型別：partial 資料，或 deep-partial Schema 本體
 */
export type IZodTypeActualInput<T extends z.ZodType> = IZodTypeInferPartial<T> | IZodDeepPartialSchema<T>;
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
export declare function testMatchSchema<T extends z.ZodType>(t: TestContext, actual: IZodTypeActualInput<NoInfer<T>>, schema: T, message?: string): asserts actual is z.infer<T>;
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
export declare function testPartialMatchSchema<T extends z.ZodType>(t: TestContext, actual: IZodTypeActualInput<NoInfer<T>>, schema: T, message?: string): asserts actual is IZodTypeInferPartial<T>;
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
export declare function zodParseDeepPartial<T extends z.ZodType>(schema: T, actual: IZodTypeActualInput<NoInfer<T>>): unknown;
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
export declare function zodSafeParseDeepPartial<T extends z.ZodType>(schema: T, actual: IZodTypeActualInput<NoInfer<T>>): z.ZodSafeParseSuccess<unknown> | z.ZodSafeParseError<unknown>;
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
export declare function testAssertRegisterZod(): void;

export {
	testAssertRegisterZod as default,
};

export {};
