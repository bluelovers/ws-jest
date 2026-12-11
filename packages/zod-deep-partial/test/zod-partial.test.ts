/// <reference types="node" />
import { describe, test } from "node:test";
import { z } from "zod";
import { zodToDeepPartial, zodToPartial } from "../src/index";

/** 涵蓋巢狀物件、陣列、optional 與 nullable 欄位的測試 Schema */
const buildUserSchema = () =>
	z.object({
		name: z.string(),
		age: z.number(),
		address: z.object({
			city: z.string(),
			zip: z.string(),
		}),
		tags: z.array(z.string()),
		nickname: z.string().optional(),
		memo: z.string().nullable(),
	});

describe("zodToDeepPartial", () =>
{
	test("巢狀物件各層欄位皆可省略，型別仍受約束", (t: test.TestContext) =>
	{
		const deep = zodToDeepPartial(buildUserSchema());

		const summary = {
			empty: deep.safeParse({}).success,
			nestedEmpty: deep.safeParse({ address: {} }).success,
			memoNull: deep.safeParse({ memo: null }).success,
			invalidAge: deep.safeParse({ age: "x" }).success,
		};

		/** 部分斷言鎖定核心契約，其餘結構輪廓交由快照守護 */
		t.assert.partialDeepStrictEqual(summary, {
			empty: true,
			nestedEmpty: true,
			memoNull: true,
			invalidAge: false,
		});
		t.assert.snapshot(summary);
	});

	test("根層陣列元素維持必填", (t: test.TestContext) =>
	{
		const deepArray = zodToDeepPartial(z.array(z.string()));

		const summary = {
			elementUndefined: deepArray.safeParse([undefined]).success,
		};

		t.assert.strictEqual(summary.elementUndefined, false);
		t.assert.snapshot(summary);
	});
});

describe("zodToPartial", () =>
{
	test("僅第一層欄位可省略，巢狀物件維持必填", (t: test.TestContext) =>
	{
		const shallow = zodToPartial(buildUserSchema());

		const summary = {
			empty: shallow.safeParse({}).success,
			nestedEmpty: shallow.safeParse({ address: {} }).success,
			nestedComplete: shallow.safeParse({ address: { city: "x", zip: "y" } }).success,
		};

		t.assert.partialDeepStrictEqual(summary, {
			empty: true,
			nestedEmpty: false,
			nestedComplete: true,
		});
		t.assert.snapshot(summary);
	});

	test("根層陣列元素與其他 schema 整體轉為可選", (t: test.TestContext) =>
	{
		const shallowArray = zodToPartial(z.array(z.string()));
		const shallowString = zodToPartial(z.string());

		const summary = {
			arrayElementUndefined: shallowArray.safeParse([undefined]).success,
			stringUndefined: shallowString.safeParse(undefined).success,
		};

		t.assert.partialDeepStrictEqual(summary, {
			arrayElementUndefined: true,
			stringUndefined: true,
		});
		t.assert.snapshot(summary);
	});
});
