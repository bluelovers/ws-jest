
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

/** yargs 解析結果 (Parsed Argv)：自有選項、已宣告轉發選項與未知 token `_` */
export type IParsedYargs = IUnpackYargsSyncPartial<IReturnYargs>;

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
		/**
		 * 本套件自有行為選項 (Own Behaviour Option)：僅控制是否輸出命令列，不轉發給 runner
		 */
		.option('verbose', {
			boolean: true,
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
		 * 可重複轉發選項 (Repeatable Forward Option)：一個 `--test-reporter` 對應一個 reporter，
		 * 值可為 node 內建名稱 (spec/dot/tap/junit/lcov) 或自訂模組路徑，故不設 choices
		 */
		.option('test-reporter', {
			string: true,
			array: true,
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
 * 供 rewriteTestArgs 組裝轉發序列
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
