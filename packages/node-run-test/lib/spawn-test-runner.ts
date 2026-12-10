import { sync as spawnSync } from 'cross-spawn-extra';
import process from 'node:process';

import { EnumRunMode } from './yargs-setting';

export interface ISpawnTestRunnerOptions
{
	cwd?: string;
	/** 記錄模式 (Verbose Mode)：撈送前輸出可複製執行的命令列 `$ <bin> <args>` */
	verbose?: boolean;
}

/**
 * 以對應 runner 撈送 (Spawn) 測試參數，並以子行程結束碼作為本行程結束碼；
 * runner編譯失敗或異常終止時一律歸為失敗
 */
export function spawnTestRunner(mode: EnumRunMode, args: readonly string[], options: ISpawnTestRunnerOptions = {}): void
{
	let { cwd, verbose } = options;
	const runnerBin = mode === EnumRunMode.tsx ? EnumRunMode.tsx : EnumRunMode.node;

	cwd ||= process.cwd();

	if (verbose)
	{
		cwd?.length && console.log('cwd:', cwd);
		console.log(`$ ${runnerBin} ${args.join(' ')}`);
	}

	const result = spawnSync(runnerBin, args, {
		stdio: 'inherit',
		cwd,
	});

	process.exitCode = result.status ?? 1;
}
