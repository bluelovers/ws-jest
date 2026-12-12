"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveMode = resolveMode;
exports.resolveTestPattern = resolveTestPattern;
exports.isTestReporterPromptRequested = isTestReporterPromptRequested;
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
 *
 * @param parsed - yargs 解析結果；mode 顯式值與 interactive 可用性皆取自於此
 */
async function resolveMode(parsed) {
    const explicitMode = parsed.mode;
    /**
     * yargs 的 `choices` 已於解析期攔截非法值，
     * 此處僅負責區分「未指定」並收窄為 enum 型別
     */
    if (explicitMode === yargs_setting_1.EnumRunMode.node || explicitMode === yargs_setting_1.EnumRunMode.tsx) {
        return explicitMode;
    }
    if ((0, env_1.isNrtInteractiveAvailable)(parsed)) {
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
/** pattern 選單選項 (Pattern Select Option)：首項 none 不選取任何 glob 以保持 node 預設，其餘為成組 glob */
const PATTERN_SELECT_OPTIONS = [
    {
        label: 'none',
        value: [],
        hint: 'Keep node default patterns',
    },
    {
        label: '**/*.node-spec.ts **/*.node-test.ts',
        value: [
            '**/*.node-spec.ts',
            '**/*.node-test.ts',
        ],
    },
    {
        label: '**/*.spec.ts **/*.test.ts',
        value: [
            '**/*.spec.ts',
            '**/*.test.ts',
        ],
    },
    {
        label: '**/*.node-spec.js **/*.node-test.js',
        value: [
            '**/*.node-spec.js',
            '**/*.node-test.js',
        ],
    },
    {
        label: '**/*.spec.js **/*.test.js',
        value: [
            '**/*.spec.js',
            '**/*.test.js',
        ],
    },
];
/**
 * 決定測試 pattern (Test Pattern)：interactive 可用時以多選清單詢問，
 * 是否已提供 pattern 由呼叫端判定；非互動環境不詢問以免阻塞 CI
 *
 * @param parsed - yargs 解析結果；interactive 選項參與可用性判定
 * @returns 選取的 glob 清單；取消、僅選 none 或非互動環境時為空陣列，維持 node 預設
 */
async function resolveTestPattern(parsed) {
    if (!(0, env_1.isNrtInteractiveAvailable)(parsed)) {
        return [];
    }
    const selected = await p.multiselect({
        message: 'Select test patterns',
        options: [...PATTERN_SELECT_OPTIONS],
    });
    /**
     * 取消（Ctrl+C）回傳空陣列；none 的 value 為空陣列，
     * 與取消同樣沿用 node 預設
     */
    if (p.isCancel(selected)) {
        return [];
    }
    return selected.flat();
}
/**
 * 判斷是否已請求詢問測試報告器 (Reporter Prompt Requested)：
 * `--interactive` 明確指定時依其決定；否則 `--test-reporter` 有輸入但沒有值時為 true。
 * 未輸入的選項其鍵不會出現於 yargs 解析結果，據此區分「有輸入但沒有值」與「沒輸入」，
 * 沒輸入且未指定互動模式時為 false，維持 node 預設輸出
 *
 * @param parsed - yargs 解析結果 (Parsed Argv)
 */
function isTestReporterPromptRequested(parsed) {
    var _a;
    if ((parsed === null || parsed === void 0 ? void 0 : parsed.interactive) !== undefined) {
        return parsed.interactive;
    }
    return parsed !== undefined
        && 'test-reporter' in parsed
        && !((_a = parsed['test-reporter']) === null || _a === void 0 ? void 0 : _a.length);
}
/**
 * 決定轉發用測試報告器 (Test Reporter)：已設定時直接沿用，
 * 已請求詢問且 interactive 可用時以多選清單詢問，
 * 未請求詢問或非互動環境維持未設定以免阻塞 CI
 *
 * @param parsed - yargs 解析結果 (Parsed Argv)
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
     * 沒輸入且未指定互動模式時不詢問，維持 node 預設輸出
     */
    if (!isTestReporterPromptRequested(parsed)) {
        return [];
    }
    /**
     * 非互動環境（CI、非 TTY、NRT_DISABLE_INTERACTIVE 停用或 --no-interactive）
     * 無人可回應選單，維持未設定以免行程阻塞
     */
    if ((0, env_1.isNrtInteractiveAvailable)(parsed)) {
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