import { IRunParsedYargs } from './yargs-setting';
/** 依 `CLI_REMAP` 將已宣告的轉發選項還原為 node 原生參數 (Native Flag) */
export declare function collectRemappedArgs(parsed: IRunParsedYargs): string[];
/**
 * 組裝轉發用測試參數：先修正 pattern 位置，再還原已宣告的轉發選項，
 * 最後補上 `--test` 開頭
 */
export declare function rewriteTestArgs(parsed: IRunParsedYargs): string[];
