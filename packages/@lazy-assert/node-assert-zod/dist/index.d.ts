import { TestContext } from 'node:test';
import { ITSDeepPartial } from 'ts-type';
import { z } from 'zod';

export type IZodDeepPartialSchema<T extends z.ZodType> = typeof z.deepPartial extends (schema: T) => infer R ? R : never;
export type IZodTypeInferPartial<T extends z.ZodType> = Partial<z.infer<T>> | Partial<ITSDeepPartial<z.infer<T>>>;
export type IZodTypeActualInput<T extends z.ZodType> = IZodTypeInferPartial<T> | IZodDeepPartialSchema<T>;
export declare function testMatchSchema<T extends z.ZodType>(t: TestContext, actual: IZodTypeActualInput<NoInfer<T>>, schema: T, message?: string): asserts actual is z.infer<T>;
export declare function testPartialMatchSchema<T extends z.ZodType>(t: TestContext, actual: IZodTypeActualInput<NoInfer<T>>, schema: T, message?: string): asserts actual is IZodTypeInferPartial<T>;
export declare function testAssertRegisterZod(): void;

export {
	testAssertRegisterZod as default,
};

export {};
