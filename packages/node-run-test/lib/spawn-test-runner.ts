import { sync as spawnSync, type SpawnSyncOptions } from 'cross-spawn-extra';
import process from 'node:process';

import { resolveNrtStripAnsi } from './types/env';
import { EnumRunMode, IRunParsedYargs } from './yargs-setting';
import { ITSRequiredWith } from 'ts-type';

export type ISpawnTestRunnerOptions = ITSRequiredWith<IRunParsedYargs, 'cwd'> & {
	/**
	 * 子行程環境變數 (Child Env)：由 resolveEnv 解析傳入；
	 * 未提供時 spawn 預設繼承 process.env
	 */
	env?: NodeJS.ProcessEnv;
};

/**
 * 以對應 runner 撈送 (Spawn) 測試參數，並以子行程結束碼作為本行程結束碼；
 * runner編譯失敗或異常終止時一律歸為失敗
 *
 * @param mode - 最終執行模式，其值即 runner 執行檔名稱 (node / tsx)
 */
export function spawnTestRunner(mode: EnumRunMode, args: readonly string[], options: ISpawnTestRunnerOptions)
{
	const { cwd, verbose } = options;

	let spawnSyncOptions: SpawnSyncOptions = {
		cwd,
		stdio: 'inherit',
		encoding: options.encoding,
		stripAnsi: resolveNrtStripAnsi() ?? options.stripAnsi,
		env: options.env,
	};

	if (verbose)
	{
		cwd.length && console.log('cwd:', cwd);
		console.log(`$ ${mode} ${args.join(' ')}`);
	}

	const result = spawnSync(mode, args, spawnSyncOptions);

	process.exitCode = result.status ?? 1;

	return result;
}
