"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnumRunMode = void 0;
exports.setupToYargs = setupToYargs;
exports.parseCliArgs = parseCliArgs;
exports.hasOptionInputWithoutValue = hasOptionInputWithoutValue;
const tslib_1 = require("tslib");
const yargs_1 = tslib_1.__importDefault(require("yargs"));
/** 執行模式 (Execution Mode)：以 node 原生 runner 或 tsx 撈送測試 */
var EnumRunMode;
(function (EnumRunMode) {
    EnumRunMode["node"] = "node";
    EnumRunMode["tsx"] = "tsx";
})(EnumRunMode || (exports.EnumRunMode = EnumRunMode = {}));
function setupToYargs(yargs) {
    const _return = yargs
        .option('cwd', {
        string: true,
        describe: 'Working directory for running tests',
    })
        .option('mode', {
        string: true,
        choices: [EnumRunMode.node, EnumRunMode.tsx],
        describe: 'Execution mode: node or tsx',
    })
        /**
         * 子行程輸出選項 (Spawn Output Option)：交由 spawnSync 處理子行程輸出，不轉發給 runner
         */
        .option('encoding', {
        string: true,
        describe: 'Encoding for spawned output',
    })
        .option('stripAnsi', {
        boolean: true,
        describe: 'Strip ANSI escape sequences from spawned output',
    })
        /**
         * 環境變數選項 (Environment Option)：載入 .env 檔案並覆寫子行程環境變數，
         * 屬本套件自有行為，不轉發給 runner
         */
        .option('findEnv', {
        boolean: true,
        describe: 'Search for .env files automatically',
    })
        .option('envVar', {
        string: true,
        array: true,
        describe: 'Override an environment variable as key=value; can be specified multiple times',
    })
        .option('envFile', {
        string: true,
        describe: 'Env file to load; takes precedence over --find-env',
    })
        /**
         * 本套件自有行為選項 (Own Behaviour Option)：僅控制是否輸出命令列，不轉發給 runner
         */
        .option('verbose', {
        boolean: true,
        describe: 'Print the actual command line being executed',
    })
        /**
         * 互動模式選項 (Interactive Option)：未指定 reporter 時觸發清單詢問，
         * 屬本套件自有行為，不轉發給 runner
         */
        .option('interactive', {
        boolean: true,
        describe: 'Prompt for a test reporter when --test-reporter is not set',
    })
        .option('test-update-snapshots', {
        boolean: true,
        alias: [
            'u',
            'updateSnapshot',
            'update-snapshot',
        ],
        describe: 'Update test snapshots',
    })
        .option('experimental-test-coverage', {
        boolean: true,
        alias: [
            'coverage',
        ],
        describe: 'Output test coverage report',
    })
        /**
         * 可重複轉發選項 (Repeatable Forward Option)：一個 `--test-reporter` 對應一個 reporter，
         * 值可為 node 內建名稱 (spec/dot/tap/junit/lcov) 或自訂模組路徑，故不設 choices
         */
        .option('test-reporter', {
        string: true,
        array: true,
        alias: [
            'reporters',
            'reporter',
        ],
        describe: 'Test reporter; can be specified multiple times',
    })
        .option('file', {
        string: true,
        array: true,
        describe: 'Glob pattern for selecting test files; can be specified multiple times',
    })
        /**
         * 虛位選項 (Placeholder Option)：僅使輸入端的 `--test` 被 yargs 剝除，
         * 轉發序列的 `--test` 開頭由轉發器統一輸出
         */
        .option('test', {
        boolean: true,
        describe: 'dummy flag for yargs, do not use',
    });
    return _return;
}
/**
 * 以 yargs 解析自有選項 (Own Options)；未知 token 與位置參數保留在 `_`，
 * 供 rewriteTestArgs 組裝轉發序列
 */
function parseCliArgs(args) {
    return setupToYargs((0, yargs_1.default)([...args])
        .parserConfiguration({
        'unknown-options-as-args': true,
    })
        .help(false)
        .version(false)).parseSync();
}
/**
 * 判定選項是否有輸入但沒有值 (Option Input Without Value)：僅適用非 boolean 選項，
 * boolean 以旗標形式輸入、輸入本身即是值故不納入判定；
 * 陣列型的空陣列與字串型的空字串為「沒有值」，
 * 鍵不存在代表使用者沒輸入，回傳 false
 *
 * @param parsed - yargs 解析結果；缺省時無從判定，回傳 false
 * @param option - 要判定的選項名 (Option Name)
 */
function hasOptionInputWithoutValue(parsed, option) {
    /**
     * 沒輸入的選項其鍵不會出現於解析結果
     */
    if (parsed === undefined || !(option in parsed)) {
        return false;
    }
    const value = parsed[option];
    if (typeof value === 'boolean') {
        return false;
    }
    /**
     * 陣列型以長度判定、其餘（字串型）以空字串判定是否為空值
     */
    if (Array.isArray(value)) {
        return value.length === 0;
    }
    return value === '';
}
//# sourceMappingURL=yargs-setting.js.map