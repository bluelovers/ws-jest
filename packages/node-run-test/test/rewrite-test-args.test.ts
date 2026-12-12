/// <reference types="node" />
import { describe, test, type TestContext } from 'node:test';

import { hasPattern, rewriteTestArgs } from '../lib/rewrite-test-args';
import { parseCliArgs, type IRunParsedYargs } from '../lib/yargs-setting';

import { assertCliSnapshot } from './helpers/assert-cli-snapshot';

/** 以 CLI 原始輸入取得最終轉發序列 (Forwarded Argv) */
function _runCli(argv: readonly string[]): string[]
{
	return rewriteTestArgs(parseCliArgs(argv));
}

describe('rewriteTestArgs', () =>
{
	describe('pattern 位置修正 (Pattern Reposition)', () =>
	{
		test('開頭連續的非選項 token 移至序列結尾', (t: TestContext) =>
		{
			t.assert.deepStrictEqual(
				_runCli(['foo.test.ts', '--require', 'x']),
				['--test', '--require', 'x', 'foo.test.ts'],
			);
		});

		test('多個 pattern 依原相對順序移至結尾', (t: TestContext) =>
		{
			t.assert.deepStrictEqual(
				_runCli(['a.test.ts', 'b.test.ts']),
				['--test', 'a.test.ts', 'b.test.ts'],
			);
		});

		test('第一個選項之後的非選項 token 不視為 pattern', (t: TestContext) =>
		{
			t.assert.deepStrictEqual(
				_runCli(['--require', 'x', 'foo.test.ts']),
				['--test', '--require', 'x', 'foo.test.ts'],
			);
		});

		test('無任何參數時僅輸出 --test', (t: TestContext) =>
		{
			t.assert.deepStrictEqual(_runCli([]), ['--test']);
		});
	});

	describe('file 選項 (File Pattern Option)', () =>
	{
		test('指定的 glob 移至序列結尾', (t: TestContext) =>
		{
			t.assert.deepStrictEqual(
				_runCli(['--file=**/*.test.ts']),
				['--test', '**/*.test.ts'],
			);
		});

		test('多個 file 依輸入順序移至結尾', (t: TestContext) =>
		{
			t.assert.deepStrictEqual(
				_runCli([
					'--file=a/**',
					'--file=b/**',
				]),
				['--test', 'a/**', 'b/**'],
			);
		});

		test('空白分隔的值亦被 yargs 收取', (t: TestContext) =>
		{
			t.assert.deepStrictEqual(
				_runCli(['--file', 'foo.test.ts']),
				['--test', 'foo.test.ts'],
			);
		});

		test('file 輸出於裸位置 pattern 之前', (t: TestContext) =>
		{
			t.assert.deepStrictEqual(
				_runCli(['--file=declared.test.ts', 'bare.test.ts']),
				['--test', 'declared.test.ts', 'bare.test.ts'],
			);
		});
	});

	describe('自有選項 (Own Options)', () =>
	{
		test('輸入端 --test 被剝除且輸出端固定置於最前', (t: TestContext) =>
		{
			t.assert.deepStrictEqual(
				_runCli(['--test', 'foo.test.ts']),
				['--test', 'foo.test.ts'],
			);
		});

		test('mode / cwd / verbose 不轉發給 runner', (t: TestContext) =>
		{
			t.assert.deepStrictEqual(
				_runCli([
					'--mode', 'tsx',
					'--cwd', 'D:\\proj',
					'--verbose',
					'foo.test.ts',
				]),
				['--test', 'foo.test.ts'],
			);
		});
	});

	describe('命令列快照 (Command Snapshot)', () =>
	{
		test('pattern 與未知選項混用的轉發序列', (t: TestContext) =>
		{
			const actual = _runCli([
				'foo.test.ts',
				'--require', 'x',
				'--test-reporter=spec',
			]);

			t.assert.snapshot(actual);
		});

		test('完整參數組合的轉發序列', (t: TestContext) =>
		{
			const actual = _runCli([
				'--mode', 'tsx',
				'--test-reporter', 'spec',
				'--test-reporter=dot',
				'-u',
				'--coverage',
				'--verbose',
				'foo.test.ts',
			]);

			t.assert.snapshot(actual);
		});

		/**
		 * 無值輸入案例 (No-Value Case)：CLI 輸入字串與 yargs 選項名拼寫不一致
		 * （如 `--env-var` 對 `envVar`），故逐一宣告兩者
		 */
		const NO_VALUE_OPTIONS: readonly { flag: string; option: keyof IRunParsedYargs }[] = [
			{ flag: '--test-reporter', option: 'test-reporter' },
			{ flag: '--file', option: 'file' },
			{ flag: '--env-var', option: 'envVar' },
			{ flag: '--encoding', option: 'encoding' },
			{ flag: '--strip-ansi', option: 'stripAnsi' },
		];

		for (const { flag, option } of NO_VALUE_OPTIONS)
		{
			test(`${flag} 有輸入但沒有值`, (t: TestContext) =>
			{
				const parsed = parseCliArgs([flag]);
				const actual = rewriteTestArgs(parsed);

				assertCliSnapshot(t, {
					argv: actual,
					parseState: {
						parsed,
						option,
					},
				});
			});
		}
	});
});

describe('hasPattern', () =>
{
	test('無任何參數時為 false', (t: TestContext) =>
	{
		t.assert.strictEqual(hasPattern(parseCliArgs([])), false);
	});

	test('位置 pattern 為 true', (t: TestContext) =>
	{
		t.assert.strictEqual(hasPattern(parseCliArgs(['foo.test.ts'])), true);
	});

	test('file 選項為 true', (t: TestContext) =>
	{
		t.assert.strictEqual(hasPattern(parseCliArgs(['--file=a/**'])), true);
	});

	test('僅未知選項時為 false', (t: TestContext) =>
	{
		t.assert.strictEqual(hasPattern(parseCliArgs(['--require', 'x'])), false);
	});

	test('第一個選項之後的 token 不算 pattern', (t: TestContext) =>
	{
		t.assert.strictEqual(hasPattern(parseCliArgs(['--require', 'x', 'foo.test.ts'])), false);
	});
});
