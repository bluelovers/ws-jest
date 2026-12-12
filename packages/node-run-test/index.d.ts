import { rewriteTestArgs } from './lib/rewrite-test-args';
export { rewriteTestArgs };
/**
 * 轉發執行入口：解析參數 → 決定執行模式 → 決定最終值與預設值 → 解析環境變數 →
 * 互動模式選取 pattern → 互動模式選取報告器 → 組裝轉發參數 → 撈送 runner
 */
export declare function run(rawArgs: readonly string[]): Promise<import("node:child_process").SpawnSyncReturns<Buffer<ArrayBufferLike>>>;
