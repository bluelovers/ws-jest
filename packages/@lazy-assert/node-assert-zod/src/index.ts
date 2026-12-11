
import { test, type TestContext } from "node:test";
import { z } from "zod";
import type { ITSDeepPartial } from "ts-type";

type IZodDeepPartialSchema<T extends z.ZodType> = typeof z.deepPartial extends (schema: T) => infer R ? R : never;

export type IZodTypeInferPartial<T extends z.ZodType> = Partial<z.infer<T>> | Partial<ITSDeepPartial<z.infer<T>>>;

export type IZodTypeActualInput<T extends z.ZodType> = IZodTypeInferPartial<T> | IZodDeepPartialSchema<T>;

declare module "node:test"
{
	interface TestContextAssert
	{
		/**
		 * 驗證資料符合 Zod Schema，並自動將 actual 的型別收窄為該 Schema 的推導型別
		 */
		matchSchema<T extends z.ZodType>(
			actual: IZodTypeActualInput<NoInfer<T>>,
			schema: T,
			message?: string,
		): asserts actual is z.infer<T>;

		/**
		 * 類似 partialDeepStrictEqual：只驗證 actual 中有出現的欄位是否符合 Schema（支援巢狀物件）
		 */
		partialMatchSchema<T extends z.ZodType>(
			actual: IZodTypeActualInput<NoInfer<T>>,
			schema: T,
			message?: string,
		): asserts actual is ITSDeepPartial<z.infer<T>>;
	}
}

export function testMatchSchema<T extends z.ZodType>(t: TestContext, actual: IZodTypeActualInput<NoInfer<T>>, schema: T, message?: string): asserts actual is z.infer<T>
{
	const result = schema.safeParse(actual);
	if (!result.success)
	{
		message ||= `Schema 驗證失敗`;
		t.assert.fail(`${message}:\n${z.prettifyError(result.error)}`);
	}
}

export function testPartialMatchSchema<T extends z.ZodType>(t: TestContext, actual: IZodTypeActualInput<NoInfer<T>>, schema: T, message?: string): asserts actual is IZodTypeInferPartial<T>
{
	const partialSchema = z.deepPartial(schema);
	testMatchSchema(t, actual, partialSchema, message || 'Partial Schema 驗證失敗');
}

export function testAssertRegisterZod()
{
	test.assert.register(
		"matchSchema",
		function <T extends z.ZodType>(this: TestContext, actual: IZodTypeActualInput<NoInfer<T>>, schema: T, message?: string): asserts actual is z.infer<T>
		{
			return testMatchSchema(this, actual, schema, message);
		}
	);

	test.assert.register(
		"partialMatchSchema",
		function <T extends z.ZodType>(this: TestContext, actual: IZodTypeActualInput<NoInfer<T>>, schema: T, message?: string): asserts actual is IZodTypeInferPartial<T>
		{
			return testPartialMatchSchema(this, actual, schema, message);
		}
	);
}

export default testAssertRegisterZod;
