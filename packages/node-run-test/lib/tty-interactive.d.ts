import { EnumRunMode, IParsedYargs } from './yargs-setting';
/**
 * 決定執行模式 (Execution Mode)：顯式選項優先，缺省時於互動式終端 (TTY) 詢問，
 * 非互動環境直接採預設值以免阻塞 CI
 */
export declare function resolveMode(explicitMode?: string): Promise<EnumRunMode>;
/**
 * 決定轉發用測試報告器 (Test Reporter)：已設定時直接沿用，
 * 互動式終端 (TTY) 且未設定時以多選清單詢問，非互動環境維持未設定以免阻塞 CI
 *
 * @param current - 使用者已設定的 reporter 清單
 * @returns 最終生效的 reporter 清單；取消或僅選 none 時為空陣列
 */
export declare function resolveTestReporter(parsed?: IParsedYargs): Promise<string[]>;
