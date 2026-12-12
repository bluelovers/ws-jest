"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveRunOptions = resolveRunOptions;
const tslib_1 = require("tslib");
const node_process_1 = tslib_1.__importDefault(require("node:process"));
const yargs_setting_1 = require("./yargs-setting");
/**
 * 決定最終值與預設值 (Resolve Final Values)：顯式或已決定值優先，
 * 未決定值（undefined）一律於此補上預設值
 *
 * @param parsed - yargs 解析結果 (Parsed Argv)
 * @param decidedMode - resolveMode 已決定的模式；取消或非互動環境時為 undefined
 * @returns cwd 與 mode 已修正的解析結果
 */
function resolveRunOptions(parsed, decidedMode) {
    var _a;
    return {
        ...parsed,
        cwd: (_a = parsed.cwd) !== null && _a !== void 0 ? _a : node_process_1.default.cwd(),
        mode: decidedMode !== null && decidedMode !== void 0 ? decidedMode : yargs_setting_1.EnumRunMode.node,
    };
}
//# sourceMappingURL=resolve-run-options.js.map