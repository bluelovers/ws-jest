
import { Argv } from 'yargs';
import yargs from 'yargs';

import { IYargsSync } from '@yarn-tool/types';

/** 執行模式 (Execution Mode)：以 node 原生 runner 或 tsx 撈送測試 */
export enum EnumRunMode
{
	node = 'node',
	tsx = 'tsx',
}

/** 轉發選項的 canonical 鍵名 (Canonical Option Key)：alias 一律正規化回此名稱 */
const OPTION_TEST_UPDATE_SNAPSHOTS = 'test-update-snapshots';

/** 相容選項鍵名 (Compat Option Key)：由 yargs 解析後還原為 node 原生測試參數 */
const OPTION_COVERAGE = 'coverage';

/** `coverage` 對應的 node 原生測試參數 (Native Test Flag) */
const NODE_TEST_COVERAGE_FLAG = '--experimental-test-coverage';

export function setupToYargs<T>(yargs: Argv<T>)
{
	const _return = yargs
		.option('cwd', {
			string: true,
		})
		.option('mode', {
			string: true,
			choices: [EnumRunMode.node, EnumRunMode.tsx],
		})
		.option(OPTION_TEST_UPDATE_SNAPSHOTS, {
			boolean: true,
			alias: [
				'u',
				'updateSnapshot',
			],
		})
		.option(OPTION_COVERAGE, {
			boolean: true,
		})
		/**
		 * 虛位選項 (Placeholder Option)：僅使輸入端的 `--test` 被 yargs 剝除，
		 * 轉發序列的 `--test` 開頭由轉發器統一輸出
		 */
		.option('test', {
			boolean: true,
		})
	;

	return _return as any as IYargsSync<typeof _return>
}

/**
 * 以 yargs 解析自有選項 (Own Options)；未知 token 與位置參數保留在 `_`，
 * 供 collectForwardArgs 組裝轉發序列
 */
export function parseCliArgs(args: readonly string[])
{
	return setupToYargs(
		yargs([...args])
			.parserConfiguration({
				'unknown-options-as-args': true,
			})
			.help(false)
			.version(false),
	).parseSync();
}

/**
 * 組裝轉發用 token 序列：`_` 保留未知 token 的原始相對順序，
 * 已宣告的轉發選項則以 canonical 名稱還原
 */
export function collectForwardArgs(parsed: ReturnType<typeof parseCliArgs>): string[]
{
	const forwardArgs: string[] = [];

	/**
	 * alias 形式 (如 `-u`) 已被 yargs 剝除，
	 * 不還原即會在轉發時遺失該測試選項
	 */
	if (parsed[OPTION_TEST_UPDATE_SNAPSHOTS])
	{
		forwardArgs.push(`--${OPTION_TEST_UPDATE_SNAPSHOTS}`);
	}

	forwardArgs.push(...parsed._.map(String));

	return forwardArgs;
}
