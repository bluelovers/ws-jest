"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.collectRemappedArgs = collectRemappedArgs;
exports.hasPattern = hasPattern;
exports.rewriteTestArgs = rewriteTestArgs;
/** 已宣告的轉發選項 (Declared Forward Option) → 轉發時輸出的 node 原生參數 */
const CLI_REMAP = {
    ['test-update-snapshots']: {
        flag: '--test-update-snapshots',
        takesValue: false,
    },
    ['experimental-test-coverage']: {
        flag: '--experimental-test-coverage',
        takesValue: false,
    },
    ['test-reporter']: {
        flag: '--test-reporter',
        takesValue: true,
    },
};
/** 依 `CLI_REMAP` 將已宣告的轉發選項還原為 node 原生參數 (Native Flag) */
function collectRemappedArgs(parsed) {
    const remappedArgs = [];
    for (const [key, { flag, takesValue }] of Object.entries(CLI_REMAP)) {
        const value = parsed[key];
        if (!value) {
            continue;
        }
        if (takesValue) {
            /**
             * 帶值選項可重複出現（多個 reporter），
             * 逐項以 `flag=value` 輸出，避免值以空白分隔時被下游再解析
             */
            for (const item of value) {
                remappedArgs.push(`${flag}=${item}`);
            }
        }
        else {
            remappedArgs.push(flag);
        }
    }
    return remappedArgs;
}
/** `_` 開頭連續的非選項 token 之切分位置 (Pattern Split Index)：第一個選項的位置，無選項時為尾端 */
function findPatternSplitIndex(unknownArgs) {
    /**
     * pattern 僅認 `_` 開頭連續的非選項 token，遇第一個選項即停止；
     * 其後的 token 可能是選項的值，不得再誤判為 pattern
     */
    const firstOptionIndex = unknownArgs.findIndex(token => token.startsWith('-'));
    return firstOptionIndex === -1 ? unknownArgs.length : firstOptionIndex;
}
/**
 * 判斷是否已提供 pattern (Has Pattern)：file 選項或 `_` 開頭的非選項 token 任一存在，
 * 與 rewriteTestArgs 的 pattern 判定共用同一來源
 */
function hasPattern(parsed) {
    var _a;
    return Boolean((_a = parsed.file) === null || _a === void 0 ? void 0 : _a.length) || findPatternSplitIndex(parsed._.map(String)) > 0;
}
/**
 * 組裝轉發用測試參數：先修正 pattern 位置，再還原已宣告的轉發選項，
 * 最後補上 `--test` 開頭
 */
function rewriteTestArgs(parsed) {
    var _a;
    const unknownArgs = parsed._.map(String);
    const splitIndex = findPatternSplitIndex(unknownArgs);
    const patterns = [
        ...((_a = parsed.file) !== null && _a !== void 0 ? _a : []),
        ...unknownArgs.slice(0, splitIndex),
    ];
    const forwardArgs = unknownArgs.slice(splitIndex);
    /**
     * 已宣告的轉發選項不會留在 `_`，須於 pattern 切分後還原；
     * 若先還原再切分，其前置輸出會使 pattern 偏離開頭而漏判
     */
    const remappedArgs = collectRemappedArgs(parsed);
    /**
     * 輸入端的 `--test` 已由 yargs 的虛位選項剝除，不需在此去重
     */
    return ['--test', ...remappedArgs, ...forwardArgs, ...patterns];
}
//# sourceMappingURL=rewrite-test-args.js.map