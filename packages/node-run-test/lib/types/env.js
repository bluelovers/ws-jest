"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isNrtInteractiveAvailable = isNrtInteractiveAvailable;
exports.resolveNrtStripAnsi = resolveNrtStripAnsi;
const tslib_1 = require("tslib");
const node_process_1 = tslib_1.__importDefault(require("node:process"));
const ci_info_1 = require("ci-info");
const env_bool_1 = require("env-bool");
/**
 * 讀取布林型 NRT 環境變數 (Read Boolean Env)：未設定時回傳 undefined，
 * 設定值以 envBool2 解析布林語意（1/true/yes/on 等為真值，其餘為假值）
 *
 * @param value - 環境變數字串 (Env String)
 */
function readNrtBooleanEnv(value) {
    return value === undefined ? undefined : (0, env_bool_1.envBool2)(value);
}
/**
 * 判定 interactive 是否可用 (Interactive Availability)：
 * NRT_DISABLE_INTERACTIVE 為最高優先——明確設定時直接決定結果，
 * 覆蓋 CI 與標準輸入 TTY 的判定；未設定時依 isCI 與 TTY 判定，
 * CI 環境無人回應選單、標準輸入非 TTY 時不可用
 *
 * @returns interactive 可用時為 true
 */
function isNrtInteractiveAvailable() {
    const disabled = readNrtBooleanEnv(node_process_1.default.env.NRT_DISABLE_INTERACTIVE);
    if (disabled !== undefined) {
        return !disabled;
    }
    return !ci_info_1.isCI && Boolean(node_process_1.default.stdin.isTTY);
}
/**
 * 讀取 stripAnsi 的環境變數設定 (Env Strip Ansi)：
 * 未設定時回傳 undefined 交由呼叫端決定預設值；
 * NRT_STRIP_ANSI 為最高優先，設定時覆蓋 CLI 選項
 *
 * @returns stripAnsi 的生效值；環境變數未設定時為 undefined
 */
function resolveNrtStripAnsi() {
    return readNrtBooleanEnv(node_process_1.default.env.NRT_STRIP_ANSI);
}
//# sourceMappingURL=env.js.map