import { IRunParsedYargs } from '../yargs-setting';
export interface INrtProcessEnv {
    /**
     * 停用 interactive (Disable Interactive)：最高優先，明確設定時
     * 覆蓋 CI 與標準輸入 TTY 判定；真值停用、假值強制可用，
     * 未設定時依 isCI 與標準輸入 TTY 判定可用性
     */
    NRT_DISABLE_INTERACTIVE?: string;
    /**
     * 設定 stripAnsi (Set stripAnsi)：最高優先，覆蓋 CLI 選項；
     * 真值剝除子行程輸出的 ANSI 轉義序列，假值強制不剝除
     */
    NRT_STRIP_ANSI?: string;
}
declare global {
    namespace NodeJS {
        interface ProcessEnv extends INrtProcessEnv {
            /**
             * 停用 interactive (Disable Interactive)：最高優先，明確設定時
             * 覆蓋 CI 與標準輸入 TTY 判定；真值停用、假值強制可用，
             * 未設定時依 isCI 與標準輸入 TTY 判定可用性
             */
            NRT_DISABLE_INTERACTIVE?: string;
            /**
             * 設定 stripAnsi (Set stripAnsi)：最高優先，覆蓋 CLI 選項；
             * 真值剝除子行程輸出的 ANSI 轉義序列，假值強制不剝除
             */
            NRT_STRIP_ANSI?: string;
        }
    }
}
/** interactive 可用性判定選項 (Availability Option)：附加控制是否操作 verbose */
export interface INrtInteractiveAvailableOptions {
    /**
     * 停用 verbose 操作 (Disable Verbose)：為 true 時不以 ??= 更新 parsed.verbose，
     * 供測試與其他非互動場景使用；預設（未設定）為會操作
     */
    disableOperateVerbose?: boolean;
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
export declare function isNrtInteractiveAvailable(parsed?: IRunParsedYargs, options?: INrtInteractiveAvailableOptions): boolean;
/**
 * 讀取 stripAnsi 的環境變數設定 (Env Strip Ansi)：
 * 未設定時回傳 undefined 交由呼叫端決定預設值；
 * NRT_STRIP_ANSI 為最高優先，設定時覆蓋 CLI 選項
 *
 * @returns stripAnsi 的生效值；環境變數未設定時為 undefined
 */
export declare function resolveNrtStripAnsi(): boolean | undefined;
