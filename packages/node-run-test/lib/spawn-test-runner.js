"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.spawnTestRunner = spawnTestRunner;
const tslib_1 = require("tslib");
const cross_spawn_extra_1 = require("cross-spawn-extra");
const node_process_1 = tslib_1.__importDefault(require("node:process"));
const env_1 = require("./types/env");
/**
 * 以對應 runner 撈送 (Spawn) 測試參數，並以子行程結束碼作為本行程結束碼；
 * runner編譯失敗或異常終止時一律歸為失敗
 *
 * @param mode - 最終執行模式，其值即 runner 執行檔名稱 (node / tsx)
 */
function spawnTestRunner(mode, args, options) {
    var _a, _b;
    const { cwd, verbose } = options;
    let spawnSyncOptions = {
        cwd,
        stdio: 'inherit',
        encoding: options.encoding,
        stripAnsi: (_a = (0, env_1.resolveNrtStripAnsi)()) !== null && _a !== void 0 ? _a : options.stripAnsi,
        env: options.env,
    };
    if (verbose) {
        cwd.length && console.log('cwd:', cwd);
        console.log(`$ ${mode} ${args.join(' ')}`);
    }
    const result = (0, cross_spawn_extra_1.sync)(mode, args, spawnSyncOptions);
    node_process_1.default.exitCode = (_b = result.status) !== null && _b !== void 0 ? _b : 1;
    return result;
}
//# sourceMappingURL=spawn-test-runner.js.map