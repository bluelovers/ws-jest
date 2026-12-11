"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rewriteTestArgs = void 0;
exports.run = run;
const tty_interactive_1 = require("./lib/tty-interactive");
const rewrite_test_args_1 = require("./lib/rewrite-test-args");
Object.defineProperty(exports, "rewriteTestArgs", { enumerable: true, get: function () { return rewrite_test_args_1.rewriteTestArgs; } });
const resolve_env_1 = require("./lib/resolve-env");
const spawn_test_runner_1 = require("./lib/spawn-test-runner");
const yargs_setting_1 = require("./lib/yargs-setting");
/**
 * 轉發執行入口：解析參數 → 解析環境變數 → 決定執行模式 → 互動模式選取報告器 → 組裝轉發參數 → 撈送 runner
 */
async function run(rawArgs) {
    var _a;
    const parsed = (0, yargs_setting_1.parseCliArgs)(rawArgs);
    (_a = parsed.cwd) !== null && _a !== void 0 ? _a : (parsed.cwd = process.cwd());
    const env = await (0, resolve_env_1.resolveEnv)(parsed);
    const mode = await (0, tty_interactive_1.resolveMode)(parsed.mode);
    /**
     * 互動模式下未指定 reporter 時以清單詢問，
     * 選擇結果寫回 parsed 供 rewriteTestArgs 轉發
     */
    if (parsed.interactive) {
        parsed['test-reporter'] = await (0, tty_interactive_1.resolveTestReporter)(parsed);
    }
    return (0, spawn_test_runner_1.spawnTestRunner)(mode, (0, rewrite_test_args_1.rewriteTestArgs)(parsed), { ...parsed, env });
}
//# sourceMappingURL=index.js.map