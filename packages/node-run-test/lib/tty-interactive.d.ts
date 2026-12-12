import { EnumRunMode, IRunParsedYargs } from './yargs-setting';
/**
 * 決定執行模式 (Execution Mode)：顯式選項優先，缺省時於可用的互動環境詢問，
 * 可用性由 isCI、標準輸入 TTY 與 NRT_DISABLE_INTERACTIVE 判定，
 * 非互動環境不詢問以免阻塞 CI；未取得結果時回傳 undefined，
 * 預設值由 resolveRunOptions 套用
 *
 * @param parsed - yargs 解析結果；mode 顯式值與 interactive 可用性皆取自於此
 */
export declare function resolveMode(parsed: IRunParsedYargs): Promise<EnumRunMode | undefined>;
/**
 * 決定測試 pattern (Test Pattern)：interactive 可用時以多選清單詢問，
 * 是否已提供 pattern 由呼叫端判定；非互動環境不詢問以免阻塞 CI
 *
 * @param parsed - yargs 解析結果；interactive 選項參與可用性判定
 * @returns 選取的 glob 清單；取消、僅選 none 或非互動環境時為空陣列，維持 node 預設
 */
export declare function resolveTestPattern(parsed?: IRunParsedYargs): Promise<string[]>;
/**
 * 判斷是否已請求詢問測試報告器 (Reporter Prompt Requested)：
 * `--interactive` 明確指定時依其決定；否則 `--test-reporter` 有輸入但沒有值時為 true。
 * 未輸入的選項其鍵不會出現於 yargs 解析結果，據此區分「有輸入但沒有值」與「沒輸入」，
 * 沒輸入且未指定互動模式時為 false，維持 node 預設輸出
 *
 * @param parsed - yargs 解析結果 (Parsed Argv)
 */
export declare function isTestReporterPromptRequested(parsed?: IRunParsedYargs): boolean;
/**
 * 決定轉發用測試報告器 (Test Reporter)：已設定時直接沿用，
 * 已請求詢問且 interactive 可用時以多選清單詢問，
 * 未請求詢問或非互動環境維持未設定以免阻塞 CI
 *
 * @param parsed - yargs 解析結果 (Parsed Argv)
 * @returns 最終生效的 reporter 清單；取消或僅選 none 時為空陣列
 */
export declare function resolveTestReporter(parsed?: IRunParsedYargs): Promise<string[]>;
