"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rewriteTestArgs = void 0;
exports.run = run;
const tty_interactive_1 = require("./lib/tty-interactive");
const rewrite_test_args_1 = require("./lib/rewrite-test-args");
Object.defineProperty(exports, "rewriteTestArgs", { enumerable: true, get: function () { return rewrite_test_args_1.rewriteTestArgs; } });
const resolve_env_1 = require("./lib/resolve-env");
const resolve_run_options_1 = require("./lib/resolve-run-options");
const spawn_test_runner_1 = require("./lib/spawn-test-runner");
const yargs_setting_1 = require("./lib/yargs-setting");
/**
 * 轉發執行入口：解析參數 → 決定執行模式 → 決定最終值與預設值 → 解析環境變數 →
 * 互動模式選取 pattern → 互動模式選取報告器 → 組裝轉發參數 → 撈送 runner
 */
async function run(rawArgs) {
    const parsed = (0, yargs_setting_1.parseCliArgs)(rawArgs);
    const mode = await (0, tty_interactive_1.resolveMode)(parsed);
    const resolved = (0, resolve_run_options_1.resolveRunOptions)(parsed, mode);
    const env = await (0, resolve_env_1.resolveEnv)(resolved);
    /**
     * 未提供任何 pattern 且 interactive 可用時以清單詢問，
     * 選擇結果寫入 resolved.file 供 rewriteTestArgs 轉發
     */
    if (!(0, rewrite_test_args_1.hasPattern)(resolved)) {
        const patterns = await (0, tty_interactive_1.resolveTestPattern)(resolved);
        if (patterns.length) {
            resolved.file = patterns;
        }
    }
    /**
     * 測試報告器由 resolveTestReporter 自行決定：已設定則沿用，
     * `--test-reporter` 有輸入但沒有值或指定 `--interactive` 且可互動時以清單詢問，
     * 選擇結果寫回 resolved 供 rewriteTestArgs 轉發
     */
    resolved['test-reporter'] = await (0, tty_interactive_1.resolveTestReporter)(resolved);
    return (0, spawn_test_runner_1.spawnTestRunner)(resolved.mode, (0, rewrite_test_args_1.rewriteTestArgs)(resolved), { ...resolved, env });
}
//# sourceMappingURL=index.js.map