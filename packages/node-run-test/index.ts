import { spawnSync } from 'node:child_process';
import process from 'node:process';

import * as p from '@clack/prompts';

import { parseCliArgs, stripOwnArgs } from './lib/yargs-setting';

/** 測試框架相容參數 (Compat Args) → node 原生參數的轉寫表 */
export const COMPAT_TEST_ARGS: Readonly<Record<string, string>> = {
	'-u': '--test-update-snapshots',
	'--coverage': '--experimental-test-coverage',
};

/** 需攜帶後續值的測試選項 (Value-taking Test Options)，改寫時連同其值一起搬移 */
const VALUE_TAKING_TEST_ARGS: ReadonlySet<string> = new Set([
	'--test-reporter',
	'--test-reporter-destination',
	'--test-name-pattern',
	'--test-skip-pattern',
	'--test-timeout',
	'--test-concurrency',
	'--test-shard',
]);

/**
 * 判定 token 是否為 node 原生測試選項 (Test Option)；
 * 此類參數必須落在 `--test` 之後、pattern 之前
 */
function isTestOption(token: string): boolean
{
	return token.startsWith('--test-') || token.startsWith('--experimental-test-');
}

/**
 * 依標準順序改寫參數：`[runtime options] --test [test options] [pattern]`。
 * 僅搬移測試選項與相容參數；其餘未知 token (Unknown Tokens) 原樣轉發、相對順序不變
 */
export function rewriteTestArgs(args: readonly string[]): string[]
{
	const runtimeArgs: string[] = [];
	const testOptionArgs: string[] = [];
	const tailArgs: string[] = [];
	let hasTestFlag = false;

	for (let i = 0; i < args.length; i++)
	{
		const token = args[i];

		/**
		 * `--test` 只輸出一次；缺席時由本轉發器統一補上
		 */
		if (token === '--test')
		{
			hasTestFlag = true;
			continue;
		}

		const mappedArg = COMPAT_TEST_ARGS[token] ?? token;

		/**
		 * 測試選項一律集中至 `--test` 之後，不論其原始出現位置；
		 * 帶值選項須連同值搬移，避免值被誤認成 pattern 而錯置
		 */
		if (isTestOption(mappedArg))
		{
			testOptionArgs.push(mappedArg);

			if (
				VALUE_TAKING_TEST_ARGS.has(mappedArg)
				&& i + 1 < args.length
				&& !args[i + 1].startsWith('-')
			)
			{
				testOptionArgs.push(args[++i]);
			}

			continue;
		}

		if (hasTestFlag)
		{
			tailArgs.push(mappedArg);
		}
		else
		{
			runtimeArgs.push(mappedArg);
		}
	}

	return [...runtimeArgs, '--test', ...testOptionArgs, ...tailArgs];
}

/**
 * 決定執行模式 (Execution Mode)：顯式選項優先，缺省時於互動式終端 (TTY) 詢問，
 * 非互動環境直接採 node 以免阻塞 CI
 */
async function resolveMode(explicitMode?: string): Promise<'node' | 'tsx'>
{
	if (explicitMode === 'node' || explicitMode === 'tsx')
	{
		return explicitMode;
	}

	if (!process.stdin.isTTY)
	{
		return 'node';
	}

	const selectedMode = await p.select({
		message: '選擇執行模式',
		options: [
			{ label: 'node', value: 'node' },
			{ label: 'tsx', value: 'tsx' },
		],
	});

	if (p.isCancel(selectedMode))
	{
		return 'node';
	}

	return selectedMode;
}

/** 轉發執行入口：剝除自有選項 → 標準順序改寫 → 以對應 runner 撈送 (Spawn) */
export async function run(rawArgs: readonly string[]): Promise<void>
{
	const parsed = parseCliArgs(rawArgs);
	const mode = await resolveMode(parsed.mode);
	const testArgs = rewriteTestArgs(stripOwnArgs(rawArgs));

	const runnerBin = mode === 'tsx' ? 'tsx' : 'node';
	const result = spawnSync(runnerBin, testArgs, {
		stdio: 'inherit',
		cwd: parsed.cwd,
	});

	process.exitCode = result.status ?? 1;
}
