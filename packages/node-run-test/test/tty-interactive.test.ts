/// <reference types="node" />
import { describe, test, after, type TestContext } from 'node:test';

import process from 'node:process';

import { isTestReporterPromptRequested, resolveMode, resolveTestPattern, resolveTestReporter } from '../lib/tty-interactive';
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

describe('isTestReporterPromptRequested', () =>
{
	after(() =>
	{
		delete process.env.NRT_DISABLE_INTERACTIVE;
	});

	test('有輸入但沒有值（鍵存在、值為空）時為 true', (t: TestContext) =>
	{
		const parsed = parseCliArgs(['--test-reporter']);

		t.assert.ok('test-reporter' in parsed);
		t.assert.strictEqual(isTestReporterPromptRequested(parsed), true);
	});

	test('沒輸入該選項（鍵不存在）且未指定互動模式時為 false', (t: TestContext) =>
	{
		const parsed = parseCliArgs([]);

		t.assert.ok(!('test-reporter' in parsed));
		t.assert.strictEqual(isTestReporterPromptRequested(parsed), false);
	});

	test('沒輸入該選項但 --interactive 明確開啟時為 true', (t: TestContext) =>
	{
		const parsed = parseCliArgs(['--interactive']);

		t.assert.strictEqual(isTestReporterPromptRequested(parsed), true);
	});

	test('--interactive 明確關閉時為 false', (t: TestContext) =>
	{
		t.assert.strictEqual(
			isTestReporterPromptRequested(parseCliArgs(['--no-interactive'])),
			false,
		);
		t.assert.strictEqual(
			isTestReporterPromptRequested(parseCliArgs(['--no-interactive', '--test-reporter'])),
			false,
		);
	});

	test('已提供值且未指定互動模式時為 false', (t: TestContext) =>
	{
		const parsed = parseCliArgs(['--test-reporter=spec']);

		t.assert.strictEqual(isTestReporterPromptRequested(parsed), false);
	});

	test('未提供 parsed 時為 false', (t: TestContext) =>
	{
		t.assert.strictEqual(isTestReporterPromptRequested(), false);
	});
});

describe('resolveTestReporter', () =>
{
	after(() =>
	{
		delete process.env.NRT_DISABLE_INTERACTIVE;
	});

	/**
	 * 強制非互動，使判定不依賴執行環境的 CI / TTY 狀態
	 */
	function _disableInteractive(): void
	{
		process.env.NRT_DISABLE_INTERACTIVE = '1';
	}

	test('有輸入但沒有值且非互動環境時回傳空陣列', async (t: TestContext) =>
	{
		_disableInteractive();

		const parsed = parseCliArgs(['--test-reporter']);

		t.assert.deepStrictEqual(await resolveTestReporter(parsed), []);
	});

	test('沒輸入該選項且未指定互動模式時回傳空陣列', async (t: TestContext) =>
	{
		_disableInteractive();

		t.assert.deepStrictEqual(await resolveTestReporter(parseCliArgs([])), []);
	});

	test('沒輸入該選項但非互動環境下指定 --interactive 時回傳空陣列', async (t: TestContext) =>
	{
		_disableInteractive();

		t.assert.deepStrictEqual(
			await resolveTestReporter(parseCliArgs(['--interactive'])),
			[],
		);
	});

	test('已提供值時沿用，不因非互動環境而丟失', async (t: TestContext) =>
	{
		_disableInteractive();

		const parsed = parseCliArgs(['--test-reporter=spec', '--test-reporter=dot']);

		t.assert.deepStrictEqual(await resolveTestReporter(parsed), ['spec', 'dot']);
	});

	test('已提供值時沿用，互動環境亦不再詢問', async (t: TestContext) =>
	{
		/** 強制互動可用，驗證「有值即不詢問」與環境無關 */
		process.env.NRT_DISABLE_INTERACTIVE = '0';

		const parsed = parseCliArgs(['--test-reporter=spec']);

		t.assert.deepStrictEqual(await resolveTestReporter(parsed), ['spec']);
	});

	test('未提供 parsed 時回傳空陣列', async (t: TestContext) =>
	{
		_disableInteractive();

		t.assert.deepStrictEqual(await resolveTestReporter(), []);
	});
});
