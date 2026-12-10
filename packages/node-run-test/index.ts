import { resolveMode } from './lib/resolve-mode';
import { rewriteTestArgs } from './lib/rewrite-test-args';
import { spawnTestRunner } from './lib/spawn-test-runner';
import { collectForwardArgs, parseCliArgs } from './lib/yargs-setting';

export { rewriteTestArgs };

/** 轉發執行入口：解析參數 → 決定執行模式 → 改寫參數 → 撈送 runner */
export async function run(rawArgs: readonly string[]): Promise<void>
{
	const parsed = parseCliArgs(rawArgs);
	const mode = await resolveMode(parsed.mode);

	spawnTestRunner(mode, rewriteTestArgs(collectForwardArgs(parsed)), parsed.cwd);
}
