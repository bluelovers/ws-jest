/// <reference types="node" />
import { describe, test, after, type TestContext } from 'node:test';

import process from 'node:process';

import { resolveMode, resolveTestPattern } from '../lib/tty-interactive';
import { parseCliArgs } from '../lib/yargs-setting';

describe('resolveMode', () =>
{
	after(() =>
	{
		delete process.env.NRT_DISABLE_INTERACTIVE;
	});

	test('非互動環境不詢問、回傳 undefined 且不操作 verbose', async (t: TestContext) =>
	{
		/**
		 * NRT_DISABLE_INTERACTIVE 為最高優先，確保判定必定為非互動，
		 * 使此測試不依賴執行環境的 CI / TTY 狀態
		 */
		process.env.NRT_DISABLE_INTERACTIVE = '1';

		const parsed = parseCliArgs([]);

		t.assert.strictEqual(await resolveMode(parsed), undefined);
		t.assert.strictEqual(parsed.verbose, undefined);
	});
});

describe('resolveTestPattern', () =>
{
	after(() =>
	{
		delete process.env.NRT_DISABLE_INTERACTIVE;
	});

	test('非互動環境不詢問直接回傳空陣列', async (t: TestContext) =>
	{
		/**
		 * NRT_DISABLE_INTERACTIVE 為最高優先，確保判定必定為非互動，
		 * 使此測試不依賴執行環境的 CI / TTY 狀態
		 */
		process.env.NRT_DISABLE_INTERACTIVE = '1';

		t.assert.deepStrictEqual(await resolveTestPattern(), []);
	});
});
