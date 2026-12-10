import { spawnSync } from 'node:child_process';
import process from 'node:process';

import * as p from '@clack/prompts';

import { collectForwardArgs, EnumRunMode, parseCliArgs } from './lib/yargs-setting';

/**
 * 改寫參數順序：`--test` 統一輸出於最前且只出現一次，
 * 開頭的測試 pattern (Test Pattern) 移至結尾，其餘 token 相對順序原樣轉發
 */
export function rewriteTestArgs(args: readonly string[]): string[]
{
	/**
	 * pattern 僅認開頭連續的非選項 token，遇第一個選項即停止；
	 * 其後的 token 可能是選項的值，不得再誤判為 pattern
	 */
	const firstOptionIndex = args.findIndex(token => token.startsWith('-'));
	const splitIndex = firstOptionIndex === -1 ? args.length : firstOptionIndex;
	const patterns = args.slice(0, splitIndex);
	const forwardArgs = args.slice(splitIndex);

	/**
	 * 輸入端的 `--test` 已由 yargs 的虛位選項剝除，不需在此去重
	 */
	return ['--test', ...forwardArgs, ...patterns];
}

/**
 * 決定執行模式 (Execution Mode)：顯式選項優先，缺省時於互動式終端 (TTY) 詢問，
 * 非互動環境直接採 node 以免阻塞 CI
 */
async function resolveMode(explicitMode?: string): Promise<EnumRunMode>
{
	/**
	 * yargs 的 `choices` 已於解析期攔截非法值，
	 * 此處僅負責區分「未指定」並收窄為 enum 型別
	 */
	if (explicitMode === EnumRunMode.node || explicitMode === EnumRunMode.tsx)
	{
		return explicitMode;
	}

	if (!process.stdin.isTTY)
	{
		return EnumRunMode.node;
	}

	const selectedMode = await p.select({
		message: '選擇執行模式',
		options: [
			{ label: EnumRunMode.node, value: EnumRunMode.node },
			{ label: EnumRunMode.tsx, value: EnumRunMode.tsx },
		],
	});

	if (p.isCancel(selectedMode))
	{
		return EnumRunMode.node;
	}

	return selectedMode;
}

/** 轉發執行入口：解析參數 → 組裝轉發 token → 標準順序改寫 → 以對應 runner 撈送 (Spawn) */
export async function run(rawArgs: readonly string[]): Promise<void>
{
	const parsed = parseCliArgs(rawArgs);
	const mode = await resolveMode(parsed.mode);
	const testArgs = rewriteTestArgs(collectForwardArgs(parsed));

	const runnerBin = mode === EnumRunMode.tsx ? 'tsx' : 'node';
	const result = spawnSync(runnerBin, testArgs, {
		stdio: 'inherit',
		cwd: parsed.cwd,
	});

	process.exitCode = result.status ?? 1;
}
