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
 * 判定基礎可用性 (Base Availability)：
 * NRT_DISABLE_INTERACTIVE 為最高優先——明確設定時直接決定結果，
 * 覆蓋 CLI 與 CI / TTY 的判定；其次 CLI interactive 選項明確設定時依其決定；
 * 皆未設定時依 isCI 與標準輸入 TTY 判定，
 * CI 環境無人回應選單、標準輸入非 TTY 時不可用
 *
 * @param parsed - yargs 解析結果；interactive 選項明確設定時優先於 CI / TTY 判定
 */
function isNrtInteractiveEnabled(parsed) {
    const disabled = readNrtBooleanEnv(node_process_1.default.env.NRT_DISABLE_INTERACTIVE);
    if (disabled !== undefined) {
        return !disabled;
    }
    if ((parsed === null || parsed === void 0 ? void 0 : parsed.interactive) !== undefined) {
        return parsed.interactive;
    }
    return !ci_info_1.isCI && Boolean(node_process_1.default.stdin.isTTY);
}
/**
 * 判定 interactive 是否可用 (Interactive Availability)：
 * 可用性優先順序見 isNrtInteractiveEnabled；
 * 回傳 true 即代表互動模式於此被觸發，此時若未停用操作 verbose，
 * 則以 ??= 預設開啟，使實際轉發的命令列可見
 *
 * @param parsed - yargs 解析結果；interactive 選項明確設定時優先於 CI / TTY 判定
 * @param options - 可用性附加控制 (Extra Control)
 * @param options.disableOperateVerbose - 為 true 時不更新 parsed.verbose
 * @returns interactive 可用時為 true
 */
function isNrtInteractiveAvailable(parsed, options) {
    var _a;
    const available = isNrtInteractiveEnabled(parsed);
    /**
     * 互動模式被觸發才預設開啟 verbose，使用者已明確設定時維持原值；
     * 測試或其他非互動場景可經 disableOperateVerbose 停用此操作
     */
    if (available && parsed !== undefined && !(options === null || options === void 0 ? void 0 : options.disableOperateVerbose)) {
        (_a = parsed.verbose) !== null && _a !== void 0 ? _a : (parsed.verbose = true);
    }
    return available;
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