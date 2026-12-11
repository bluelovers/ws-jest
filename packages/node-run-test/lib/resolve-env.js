"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveEnv = resolveEnv;
exports.resolveEnvCore = resolveEnvCore;
const tslib_1 = require("tslib");
const node_fs_1 = require("node:fs");
const node_process_1 = tslib_1.__importDefault(require("node:process"));
const dotenv_1 = require("dotenv");
const glob_search_1 = require("glob-search");
const node_path_1 = tslib_1.__importDefault(require("node:path"));
/**
 * 以 dotenv 語意套用環境檔 (Env File) 鍵值：既有環境變數優先，檔案僅補充未定義的鍵
 */
function applyEnvFile(target, source) {
    for (const [key, value] of Object.entries(source)) {
        target[key] = value;
    }
}
/**
 * 解析子行程環境變數 (Child Environment)：以 process.env 為基底，
 * 載入 envFile 或自動搜尋的 .env 後，最後以 envVar 明確覆寫；
 * 檔案路徑與 .env 搜尋皆以 parsed.cwd 為基底
 * envFile 存在時優先於 findEnv，且檔案缺失直接拋錯
 */
async function resolveEnv(parsed) {
    return resolveEnvCore(parsed, node_process_1.default.env);
}
async function resolveEnvCore(parsed, env) {
    var _a, _b;
    env = { ...env };
    const cwd = (_a = parsed.cwd) !== null && _a !== void 0 ? _a : node_process_1.default.cwd();
    if (parsed.envFile) {
        const envFilePath = node_path_1.default.resolve(cwd, parsed.envFile);
        /**
         * 指定檔案缺失時立即中止，避免設定被靜默忽略
         */
        if (!(0, node_fs_1.existsSync)(envFilePath)) {
            throw new Error(`env file not found: ${envFilePath}`);
        }
        applyEnvFile(env, (0, dotenv_1.parse)((0, node_fs_1.readFileSync)(envFilePath)));
    }
    else if (parsed.findEnv) {
        /**
         * 找不到 .env 屬正常情形，關閉空結果丟錯以取得空清單
         */
        let { value, cwd: searchCwd } = await (0, glob_search_1.globSearch)([
            '.env',
            '.env.local',
        ], {
            cwd,
            disableThrowWhenEmpty: true,
        });
        if (value.length && value[0] !== '.env') {
            value = value.reverse();
        }
        for (const file of value) {
            const filePath = node_path_1.default.resolve(searchCwd, file);
            applyEnvFile(env, (0, dotenv_1.parse)((0, node_fs_1.readFileSync)(filePath)));
        }
    }
    /**
     * 依輸入順序逐筆套用，後出現的 envVar 覆蓋先出現者
     */
    for (const envVar of (_b = parsed.envVar) !== null && _b !== void 0 ? _b : []) {
        /**
         * 以第一個 = 分隔鍵值；envVar 為最高覆寫來源
         */
        const eqIndex = envVar.indexOf('=');
        if (eqIndex < 1) {
            throw new Error(`invalid envVar, expected key=value: ${envVar}`);
        }
        env[envVar.slice(0, eqIndex)] = envVar.slice(eqIndex + 1);
    }
    return env;
}
//# sourceMappingURL=resolve-env.js.map