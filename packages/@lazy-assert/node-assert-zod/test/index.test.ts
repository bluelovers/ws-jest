/// <reference types="node" />
import { test, type TestContext } from "node:test";
import { z } from "zod";

import testAssertRegisterZod from "../src/index";

testAssertRegisterZod();

test('doesNotThrow: valid data passes schema parse', (t: TestContext) =>
{
	const ConfigSchema = z.object({ port: z.number() });

	t.assert.doesNotThrow(() => ConfigSchema.parse({ port: 3000 }));
});

test('matchSchema: rejects data violating schema', (t: TestContext) =>
{
	const ConfigSchema = z.object({ port: z.number() });

	t.assert.throws(() =>
	{
		t.assert.matchSchema({
			// @ts-expect-error - port should be number
			port: '3000'
		}, ConfigSchema);
	});
});

test('matchSchema: accepts data satisfying schema', (t: TestContext) =>
{
	const ConfigSchema = z.object({ port: z.number() });

	t.assert.matchSchema({ port: 3000 }, ConfigSchema);
});

test('partialMatchSchema: accepts data omitting fields', (t: TestContext) =>
{
	const ConfigSchema = z.object({
		port: z.number(),
		server: z.object({ host: z.string() }),
	});

	t.assert.partialMatchSchema({ port: 3000 }, ConfigSchema);
	t.assert.partialMatchSchema({ server: {} }, ConfigSchema);
});

test('partialMatchSchema: rejects present field violating schema', (t: TestContext) =>
{
	const ConfigSchema = z.object({
		port: z.number(),
		server: z.object({ host: z.string() }),
	});

	t.assert.throws(() =>
	{
		t.assert.partialMatchSchema({ server: {
			// @ts-expect-error - host should be string
			host: 123
		} }, ConfigSchema);
	});
});
