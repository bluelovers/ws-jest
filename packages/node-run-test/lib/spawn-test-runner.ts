import { sync as spawnSync, type SpawnSyncOptions } from 'cross-spawn-extra';
import process from 'node:process';

import { EnumRunMode, IParsedYargs } from './yargs-setting';

export interface ISpawnTestRunnerOptions extends IParsedYargs
{
	/**
	 * 子行程環境變數 (Child Env)：由 resolveEnv 解析傳入；
	 * 未提供時 spawn 預設繼承 process.env
	 */
	env?: NodeJS.ProcessEnv;
}

/**
 * 以對應 runner 撈送 (Spawn) 測試參數，並以子行程結束碼作為本行程結束碼；
 * runner編譯失敗或異常終止時一律歸為失敗
 */
export function spawnTestRunner(mode: EnumRunMode, args: readonly string[], options: ISpawnTestRunnerOptions = {})
{
	let { cwd, verbose } = options;
	const runnerBin = mode === EnumRunMode.tsx ? EnumRunMode.tsx : EnumRunMode.node;

	cwd ||= process.cwd();

	let spawnSyncOptions: SpawnSyncOptions = {
		cwd,
		stdio: 'inherit',
		encoding: options.encoding,
		stripAnsi: options.stripAnsi,
		env: options.env,
	};

	if (verbose)
	{
		cwd?.length && console.log('cwd:', cwd);
		console.log(`$ ${runnerBin} ${args.join(' ')}`);
	}

	const result = spawnSync(runnerBin, args, spawnSyncOptions);

	process.exitCode = result.status ?? 1;

	return result;
}
