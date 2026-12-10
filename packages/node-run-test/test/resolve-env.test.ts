/// <reference types="node" />
import { describe, test, before, after, type TestContext } from 'node:test';

import path from 'node:path';
import process from 'node:process';

import { resolveEnv } from '../lib/resolve-env';
import { parseCliArgs } from '../lib/yargs-setting';
import { __TEST_FIXTURES } from './__root';

/** 基底環境哨兵鍵 (Base Env Sentinel)：驗證結果以 process.env 為基底 */
const SENTINEL_KEY = 'NODE_RUN_TEST_RESOLVE_ENV';

/** resolveEnv 固定夾具根目錄 (Static Fixture Root)：唯讀測試資料 */
const __ENV_FIXTURES = path.join(__TEST_FIXTURES, 'resolve-env');

/** 僅取指定鍵依序輸出，隔離 process.env 的機器差異 (Deterministic Subset) */
function _pick(env: NodeJS.ProcessEnv, keys: readonly string[]): Record<string, string | undefined>
{
	return Object.fromEntries(keys.map(key => [key, env[key]]));
}

describe('resolveEnv', () =>
{
	before(() =>
	{
		process.env[SENTINEL_KEY] = 'from-process';
	});

	after(() =>
	{
		delete process.env[SENTINEL_KEY];
	});

	test('以 process.env 為基底環境', async (t: TestContext) =>
	{
		const env = await resolveEnv(parseCliArgs([]));

		t.assert.strictEqual(env[SENTINEL_KEY], 'from-process');
	});

	describe('envFile 檔案載入 (Env File)', () =>
	{
		/** envFile 夾具目錄 (Fixture Dir)：app.env 為載入目標，同目錄 .env 驗證 findEnv 被略過 */
		const __ENV_FILE_DIR = path.join(__ENV_FIXTURES, 'env-file');
		const __ENV_FILE = path.join(__ENV_FILE_DIR, 'app.env');

		test('指定檔案的鍵值寫入結果環境', async (t: TestContext) =>
		{
			const env = await resolveEnv(parseCliArgs(['--env-file', __ENV_FILE]));

			t.assert.deepStrictEqual(_pick(env, [
				'FILE_ONLY',
				'SHARED',
			]), {
				FILE_ONLY: 'from-file',
				SHARED: 'from-file',
			});
		});

		test('指定檔案缺失時拋出錯誤', async (t: TestContext) =>
		{
			const missing = path.join(__ENV_FILE_DIR, 'missing.env');

			await t.assert.rejects(
				() => resolveEnv(parseCliArgs(['--env-file', missing])),
				new Error(`env file not found: ${missing}`),
			);
		});

		test('envFile 存在時略過 findEnv 搜尋', async (t: TestContext) =>
		{
			const prevCwd = process.cwd();

			process.chdir(__ENV_FILE_DIR);

			try
			{
				const env = await resolveEnv(parseCliArgs([
					'--env-file', __ENV_FILE,
					'--find-env',
				]));

				t.assert.strictEqual(env['FILE_ONLY'], 'from-file');
				t.assert.strictEqual(env['FIND_ONLY'], undefined);
			}
			finally
			{
				process.chdir(prevCwd);
			}
		});

		test('envVar 覆蓋 envFile 的同名鍵', async (t: TestContext) =>
		{
			const env = await resolveEnv(parseCliArgs([
				'--env-file', __ENV_FILE,
				'--env-var', 'SHARED=from-cli',
			]));

			t.assert.deepStrictEqual(_pick(env, [
				'FILE_ONLY',
				'SHARED',
			]), {
				FILE_ONLY: 'from-file',
				SHARED: 'from-cli',
			});
		});

		test('envFile 與 envVar 合併後的環境快照', async (t: TestContext) =>
		{
			const env = await resolveEnv(parseCliArgs([
				'--env-file', __ENV_FILE,
				'--env-var', 'SHARED=from-cli',
				'--env-var', 'CLI_ONLY=from-cli',
			]));

			t.assert.snapshot(_pick(env, [
				'CLI_ONLY',
				'FILE_ONLY',
				'SHARED',
			]));
		});
	});

	describe('findEnv 自動搜尋 (Env Discovery)', () =>
	{
		/** findEnv 夾具目錄 (Fixture Dir)：.env 與 .env.local 皆為唯讀固定夾具 */
		const __ENV_FIND_DIR = path.join(__ENV_FIXTURES, 'find-env');
		let _prevCwd: string;

		before(() =>
		{
			_prevCwd = process.cwd();

			process.chdir(__ENV_FIND_DIR);
		});

		after(() =>
		{
			process.chdir(_prevCwd);
		});

		test('.env 與 .env.local 皆載入且後者覆蓋同名鍵', async (t: TestContext) =>
		{
			const env = await resolveEnv(parseCliArgs(['--find-env']));

			t.assert.deepStrictEqual(_pick(env, [
				'ONLY_ENV',
				'ONLY_LOCAL',
				'SHARED',
			]), {
				ONLY_ENV: 'from-env',
				ONLY_LOCAL: 'from-local',
				SHARED: 'from-local',
			});
		});

		test('搜尋結果與 envVar 合併後的環境快照', async (t: TestContext) =>
		{
			const env = await resolveEnv(parseCliArgs([
				'--find-env',
				'--env-var', 'ADDED=from-cli',
				'--env-var', 'SHARED=from-cli',
			]));

			t.assert.snapshot(_pick(env, [
				'ADDED',
				'ONLY_ENV',
				'ONLY_LOCAL',
				'SHARED',
			]));
		});

		test('找不到任何 .env 時不拋錯並保留基底環境', async (t: TestContext) =>
		{
			const emptyDir = path.join(__ENV_FIXTURES, 'empty');

			process.chdir(emptyDir);

			try
			{
				const env = await resolveEnv(parseCliArgs(['--find-env']));

				t.assert.deepStrictEqual(_pick(env, [
					SENTINEL_KEY,
					'ONLY_ENV',
				]), {
					[SENTINEL_KEY]: 'from-process',
					ONLY_ENV: undefined,
				});
			}
			finally
			{
				process.chdir(__ENV_FIND_DIR);
			}
		});
	});

	describe('envVar 明確覆寫 (Explicit Override)', () =>
	{
		test('key=value 寫入結果環境', async (t: TestContext) =>
		{
			const env = await resolveEnv(parseCliArgs(['--env-var', 'CLI_ONLY=from-cli']));

			t.assert.strictEqual(env['CLI_ONLY'], 'from-cli');
		});

		test('後出現的同名 envVar 覆蓋先出現者', async (t: TestContext) =>
		{
			const env = await resolveEnv(parseCliArgs([
				'--env-var', 'SHARED=first',
				'--env-var', 'SHARED=second',
			]));

			t.assert.strictEqual(env['SHARED'], 'second');
		});

		test('以第一個 = 分隔且值保留後續 =', async (t: TestContext) =>
		{
			const env = await resolveEnv(parseCliArgs(['--env-var', 'EQ=left=right']));

			t.assert.strictEqual(env['EQ'], 'left=right');
		});

		test('缺少 = 時拋出錯誤', async (t: TestContext) =>
		{
			await t.assert.rejects(
				() => resolveEnv(parseCliArgs(['--env-var', 'NOEQUAL'])),
				new Error('invalid envVar, expected key=value: NOEQUAL'),
			);
		});

		test('空鍵名時拋出錯誤', async (t: TestContext) =>
		{
			await t.assert.rejects(
				() => resolveEnv(parseCliArgs(['--env-var', '=value'])),
				new Error('invalid envVar, expected key=value: =value'),
			);
		});
	});
});
