import { resolveMode, resolveTestReporter } from './lib/tty-interactive';
import { rewriteTestArgs } from './lib/rewrite-test-args';
import { resolveEnv } from './lib/resolve-env';
import { resolveRunOptions } from './lib/resolve-run-options';
import { spawnTestRunner } from './lib/spawn-test-runner';
import { parseCliArgs } from './lib/yargs-setting';

export { rewriteTestArgs };

/**
 * 轉發執行入口：解析參數 → 決定執行模式 → 決定最終值與預設值 → 解析環境變數 → 互動模式選取報告器 → 組裝轉發參數 → 撈送 runner
 */
export async function run(rawArgs: readonly string[])
{
	const parsed = parseCliArgs(rawArgs);

	const mode = await resolveMode(parsed.mode);

	const resolved = resolveRunOptions(parsed, mode);

	const env = await resolveEnv(resolved);

	/**
	 * 互動模式下未指定 reporter 時以清單詢問，
	 * 選擇結果寫回 resolved 供 rewriteTestArgs 轉發
	 */
	if (resolved.interactive)
	{
		resolved['test-reporter'] = await resolveTestReporter(resolved);
	}

	return spawnTestRunner(resolved.mode, rewriteTestArgs(resolved), { ...resolved, env });
}
