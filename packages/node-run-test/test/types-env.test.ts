/// <reference types="node" />
import { describe, test, beforeEach, after, type TestContext } from 'node:test';

import process from 'node:process';

import { isCI } from 'ci-info';

import { isNrtInteractiveAvailable, resolveNrtStripAnsi } from '../lib/types/env';

/** NRT 環境變數鍵 (NRT Env Key)：測試期間暫存與還原的目標 */
const NRT_ENV_KEYS = [
	'NRT_DISABLE_INTERACTIVE',
	'NRT_STRIP_ANSI',
] as const;

describe('NRT 環境變數 (NRT Env)', () =>
{
	/** 原始環境變數 (Original Env)：測試後還原，避免污染同行程的其他測試 */
	const ORIGINAL_ENV = Object.fromEntries(
		NRT_ENV_KEYS.map(key => [key, process.env[key]]),
	);

	beforeEach(() =>
	{
		for (const key of NRT_ENV_KEYS)
		{
			delete process.env[key];
		}
	});

	after(() =>
	{
		for (const key of NRT_ENV_KEYS)
		{
			const value = ORIGINAL_ENV[key];

			if (value === undefined)
			{
				delete process.env[key];
			}
			else
			{
				process.env[key] = value;
			}
		}
	});

	describe('NRT_DISABLE_INTERACTIVE', () =>
	{
		test('真值停用 interactive', (t: TestContext) =>
		{
			process.env.NRT_DISABLE_INTERACTIVE = '1';

			t.assert.strictEqual(isNrtInteractiveAvailable(), false);
		});

		test('假值為最高優先，覆蓋 CI 與 TTY 判定', (t: TestContext) =>
		{
			/**
			 * 測試行程的標準輸入非 TTY，環境變數明確設定假值時
			 * 仍須回傳可用，以證明 env 優先於 isCI / isTTY 判定
			 */
			process.env.NRT_DISABLE_INTERACTIVE = '0';

			t.assert.strictEqual(isNrtInteractiveAvailable(), true);
		});

		test('無法辨識的字串視為假值（不停用）', (t: TestContext) =>
		{
			process.env.NRT_DISABLE_INTERACTIVE = 'not-a-boolean';

			t.assert.strictEqual(isNrtInteractiveAvailable(), true);
		});

		test('未設定時依 isCI 與標準輸入 TTY 判定', (t: TestContext) =>
		{
			t.assert.strictEqual(
				isNrtInteractiveAvailable(),
				!isCI && Boolean(process.stdin.isTTY),
			);
		});
	});

	describe('NRT_STRIP_ANSI', () =>
	{
		test('未設定時回傳 undefined', (t: TestContext) =>
		{
			t.assert.strictEqual(resolveNrtStripAnsi(), undefined);
		});

		test('真值字串回傳 true', (t: TestContext) =>
		{
			process.env.NRT_STRIP_ANSI = '1';

			t.assert.strictEqual(resolveNrtStripAnsi(), true);
		});

		test('假值字串回傳 false', (t: TestContext) =>
		{
			process.env.NRT_STRIP_ANSI = 'off';

			t.assert.strictEqual(resolveNrtStripAnsi(), false);
		});
	});
});
