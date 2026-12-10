import { resolveMode, resolveTestReporter } from './lib/tty-interactive';
import { rewriteTestArgs } from './lib/rewrite-test-args';
import { spawnTestRunner } from './lib/spawn-test-runner';
import { parseCliArgs } from './lib/yargs-setting';

export { rewriteTestArgs };

/**
 * 轉發執行入口：解析參數 → 決定執行模式 → 互動模式選取報告器 → 組裝轉發參數 → 撈送 runner
 */
export async function run(rawArgs: readonly string[]): Promise<void>
{
	const parsed = parseCliArgs(rawArgs);
	const mode = await resolveMode(parsed.mode);

	/**
	 * 互動模式下未指定 reporter 時以清單詢問，
	 * 選擇結果寫回 parsed 供 rewriteTestArgs 轉發
	 */
	if (parsed.interactive)
	{
		parsed['test-reporter'] = await resolveTestReporter(parsed);
	}

	spawnTestRunner(mode, rewriteTestArgs(parsed), parsed);
}
