import { IRunParsedYargs } from './yargs-setting';
/**
 * 解析子行程環境變數 (Child Environment)：以 process.env 為基底，
 * 載入 envFile 或自動搜尋的 .env 後，最後以 envVar 明確覆寫；
 * 檔案路徑與 .env 搜尋皆以 parsed.cwd 為基底
 * envFile 存在時優先於 findEnv，且檔案缺失直接拋錯
 */
export declare function resolveEnv(parsed: IRunParsedYargs): Promise<NodeJS.ProcessEnv>;
export declare function resolveEnvCore(parsed: IRunParsedYargs, env: NodeJS.ProcessEnv): Promise<NodeJS.ProcessEnv>;
