"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveMode = resolveMode;
exports.resolveTestReporter = resolveTestReporter;
const tslib_1 = require("tslib");
// @ts-ignore
const p = tslib_1.__importStar(require("@clack/prompts"));
const env_1 = require("./types/env");
const yargs_setting_1 = require("./yargs-setting");
/**
 * 決定執行模式 (Execution Mode)：顯式選項優先，缺省時於可用的互動環境詢問，
 * 可用性由 isCI、標準輸入 TTY 與 NRT_DISABLE_INTERACTIVE 判定，
 * 非互動環境不詢問以免阻塞 CI；未取得結果時回傳 undefined，
 * 預設值由 resolveRunOptions 套用
 */
async function resolveMode(explicitMode) {
    /**
     * yargs 的 `choices` 已於解析期攔截非法值，
     * 此處僅負責區分「未指定」並收窄為 enum 型別
     */
    if (explicitMode === yargs_setting_1.EnumRunMode.node || explicitMode === yargs_setting_1.EnumRunMode.tsx) {
        return explicitMode;
    }
    if ((0, env_1.isNrtInteractiveAvailable)()) {
        const selectedMode = await p.select({
            message: 'Select execution mode',
            options: [
                { label: yargs_setting_1.EnumRunMode.node, value: yargs_setting_1.EnumRunMode.node },
                { label: yargs_setting_1.EnumRunMode.tsx, value: yargs_setting_1.EnumRunMode.tsx },
            ],
        });
        if (!p.isCancel(selectedMode) && selectedMode) {
            return selectedMode;
        }
    }
    return undefined;
}
/** 可選測試報告器 (Test Reporter)：首項 none 不輸出旗標以沿用 node 預設，其餘為 node 內建名稱與自訂 reporter 模組 */
const REPORTER_SELECT_OPTIONS = [
    {
        label: 'none',
        value: '',
        hint: 'Keep node default output',
    },
    {
        label: 'spec (default)',
        value: 'spec',
        hint: 'Human-readable hierarchical test results',
    },
    {
        label: 'tap',
        value: 'tap',
        hint: 'TAP (Test Anything Protocol) output for piping to TAP-aware tools',
    },
    {
        label: 'dot',
        value: 'dot',
        hint: 'Compact output: . for pass, X for fail',
    },
    {
        label: 'junit',
        value: 'junit',
        hint: 'jUnit XML output, commonly used in CI/CD integration',
    },
    {
        label: 'lcov',
        value: 'lcov',
        hint: 'LCOV coverage report when used with the coverage flag',
    },
    {
        label: 'maybe',
        value: 'node-test-maybe/reporter.js',
        hint: 'Maybe-aware reporter; requires node-test-maybe to be installed',
    },
];
/**
 * 決定轉發用測試報告器 (Test Reporter)：已設定時直接沿用，
 * 互動式終端 (TTY) 且未設定時以多選清單詢問，非互動環境維持未設定以免阻塞 CI
 *
 * @param current - 使用者已設定的 reporter 清單
 * @returns 最終生效的 reporter 清單；取消或僅選 none 時為空陣列
 */
async function resolveTestReporter(parsed) {
    const current = parsed === null || parsed === void 0 ? void 0 : parsed['test-reporter'];
    /**
     * CLI 已明確指定 reporter 時不再詢問，避免以選單覆蓋使用者設定
     */
    if (current === null || current === void 0 ? void 0 : current.length) {
        return current;
    }
    /**
     * 非互動環境（CI、非 TTY 或 NRT_DISABLE_INTERACTIVE 停用）無人可回應選單，
     * 維持未設定以免行程阻塞
     */
    if ((0, env_1.isNrtInteractiveAvailable)()) {
        const selected = await p.multiselect({
            message: 'Select test reporters',
            options: [...REPORTER_SELECT_OPTIONS],
        });
        /**
         * 取消（Ctrl+C）與僅選 none 皆回傳空陣列，沿用 node 預設輸出；
         * 混選時 none 的空值被過濾，不輸出對應旗標
         */
        if (!p.isCancel(selected) && (selected === null || selected === void 0 ? void 0 : selected.length)) {
            return selected.filter(Boolean);
        }
    }
    return [];
}
//# sourceMappingURL=tty-interactive.js.map