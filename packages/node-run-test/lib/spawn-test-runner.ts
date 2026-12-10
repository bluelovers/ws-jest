import { spawnSync } from 'node:child_process';
import process from 'node:process';

import { EnumRunMode } from './yargs-setting';

/**
 * 以對應 runner 撈送 (Spawn) 測試參數，並以子行程結束碼作為本行程結束碼；
 * runner編譯失敗或異常終止時一律歸為失敗
 */
export function spawnTestRunner(mode: EnumRunMode, args: readonly string[], cwd?: string): void
{
	const runnerBin = mode === EnumRunMode.tsx ? EnumRunMode.tsx : EnumRunMode.node;
	const result = spawnSync(runnerBin, args, {
		stdio: 'inherit',
		cwd,
	});

	process.exitCode = result.status ?? 1;
}
