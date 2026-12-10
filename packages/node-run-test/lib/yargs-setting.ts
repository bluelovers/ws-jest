
import { Argv } from 'yargs';
import yargs from 'yargs';

import { IUnpackYargsSync, IUnpackYargsSyncPartial, IYargsSync } from '@yarn-tool/types';

/** 執行模式 (Execution Mode)：以 node 原生 runner 或 tsx 撈送測試 */
export enum EnumRunMode
{
	node = 'node',
	tsx = 'tsx',
}

type IReturnYargs = ReturnType<typeof setupToYargs>;

type IParsedYargs = IUnpackYargsSyncPartial<IReturnYargs>;

const CLI_REMAP = {
	['test-update-snapshots']: '--test-update-snapshots',
	['experimental-test-coverage']: '--experimental-test-coverage',
} as const satisfies Record<keyof IParsedYargs, string>;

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
		.option('test-update-snapshots', {
			boolean: true,
			alias: [
				'u',
				'updateSnapshot',
			],
		})
		.option('experimental-test-coverage', {
			boolean: true,
			alias: [
				'coverage',
			],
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
export function parseCliArgs(args: readonly string[]): IParsedYargs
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
export function collectForwardArgs(parsed: IParsedYargs): string[]
{
	const forwardArgs: string[] = [];

	for (const [key, value] of Object.entries(CLI_REMAP))
	{
		if (parsed[key])
		{
			forwardArgs.push(value);
		}
	}

	forwardArgs.push(...parsed._.map(String));

	return forwardArgs;
}
