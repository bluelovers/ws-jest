import { IRunParsedYargs } from './yargs-setting';
/** 依 `CLI_REMAP` 將已宣告的轉發選項還原為 node 原生參數 (Native Flag) */
export declare function collectRemappedArgs(parsed: IRunParsedYargs): string[];
/**
 * 判斷是否已提供 pattern (Has Pattern)：file 選項或 `_` 開頭的非選項 token 任一存在，
 * 與 rewriteTestArgs 的 pattern 判定共用同一來源
 */
export declare function hasPattern(parsed: IRunParsedYargs): boolean;
/**
 * 組裝轉發用測試參數：先修正 pattern 位置，再還原已宣告的轉發選項，
 * 最後補上 `--test` 開頭
 */
export declare function rewriteTestArgs(parsed: IRunParsedYargs): string[];
