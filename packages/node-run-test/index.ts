import { resolveMode, resolveTestPattern, resolveTestReporter } from './lib/tty-interactive';
import { hasPattern, rewriteTestArgs } from './lib/rewrite-test-args';
import { resolveEnv } from './lib/resolve-env';
import { resolveRunOptions } from './lib/resolve-run-options';
import { spawnTestRunner } from './lib/spawn-test-runner';
import { parseCliArgs } from './lib/yargs-setting';

export { rewriteTestArgs };

/**
 * 轉發執行入口：解析參數 → 決定執行模式 → 決定最終值與預設值 → 解析環境變數 →
 * 互動模式選取 pattern → 互動模式選取報告器 → 組裝轉發參數 → 撈送 runner
 */
export async function run(rawArgs: readonly string[])
{
	const parsed = parseCliArgs(rawArgs);

	const mode = await resolveMode(parsed);

	const resolved = resolveRunOptions(parsed, mode);

	const env = await resolveEnv(resolved);

	/**
	 * 未提供任何 pattern 且 interactive 可用時以清單詢問，
	 * 選擇結果寫入 resolved.file 供 rewriteTestArgs 轉發
	 */
	if (!hasPattern(resolved))
	{
		const patterns = await resolveTestPattern(resolved);

		if (patterns.length)
		{
			resolved.file = patterns;
		}
	}

	/**
	 * 測試報告器由 resolveTestReporter 自行決定：已設定則沿用，
	 * `--test-reporter` 有輸入但沒有值或指定 `--interactive` 且可互動時以清單詢問，
	 * 選擇結果寫回 resolved 供 rewriteTestArgs 轉發
	 */
	resolved['test-reporter'] = await resolveTestReporter(resolved);

	return spawnTestRunner(resolved.mode, rewriteTestArgs(resolved), { ...resolved, env });
}
