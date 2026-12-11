"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.spawnTestRunner = spawnTestRunner;
const tslib_1 = require("tslib");
const cross_spawn_extra_1 = require("cross-spawn-extra");
const node_process_1 = tslib_1.__importDefault(require("node:process"));
const yargs_setting_1 = require("./yargs-setting");
/**
 * 以對應 runner 撈送 (Spawn) 測試參數，並以子行程結束碼作為本行程結束碼；
 * runner編譯失敗或異常終止時一律歸為失敗
 */
function spawnTestRunner(mode, args, options = {}) {
    var _a;
    let { cwd, verbose } = options;
    const runnerBin = mode === yargs_setting_1.EnumRunMode.tsx ? yargs_setting_1.EnumRunMode.tsx : yargs_setting_1.EnumRunMode.node;
    cwd !== null && cwd !== void 0 ? cwd : (cwd = node_process_1.default.cwd());
    let spawnSyncOptions = {
        cwd,
        stdio: 'inherit',
        encoding: options.encoding,
        stripAnsi: options.stripAnsi,
        env: options.env,
    };
    if (verbose) {
        (cwd === null || cwd === void 0 ? void 0 : cwd.length) && console.log('cwd:', cwd);
        console.log(`$ ${runnerBin} ${args.join(' ')}`);
    }
    const result = (0, cross_spawn_extra_1.sync)(runnerBin, args, spawnSyncOptions);
    node_process_1.default.exitCode = (_a = result.status) !== null && _a !== void 0 ? _a : 1;
    return result;
}
//# sourceMappingURL=spawn-test-runner.js.map