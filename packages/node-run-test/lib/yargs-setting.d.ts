import yargs, { Argv } from 'yargs';
import { IUnpackYargsSyncPartial, IYargsSync } from '@yarn-tool/types';
import { ITSOmitIndexSignatures } from 'ts-type';
/** 執行模式 (Execution Mode)：以 node 原生 runner 或 tsx 撈送測試 */
export declare enum EnumRunMode {
    node = "node",
    tsx = "tsx"
}
type IReturnYargs = ReturnType<typeof setupToYargs>;
/** yargs 解析結果 (Parsed Argv)：自有選項、已宣告轉發選項與未知 token `_` */
export type IRunParsedYargs = ITSOmitIndexSignatures<IUnpackYargsSyncPartial<IReturnYargs>>;
export declare function setupToYargs<const T>(yargs: Argv<T>): IYargsSync<yargs.Argv<T & {
    cwd: string;
} & {
    mode: EnumRunMode;
} & {
    encoding: string;
} & {
    stripAnsi: boolean;
} & {
    findEnv: boolean;
} & {
    envVar: string[];
} & {
    envFile: string;
} & {
    verbose: boolean;
} & {
    interactive: boolean;
} & {
    "test-update-snapshots": boolean;
} & {
    "experimental-test-coverage": boolean;
} & {
    "test-reporter": string[];
} & {
    file: string[];
} & {
    test: boolean;
}>>;
/**
 * 以 yargs 解析自有選項 (Own Options)；未知 token 與位置參數保留在 `_`，
 * 供 rewriteTestArgs 組裝轉發序列
 */
export declare function parseCliArgs(args: readonly string[]): IRunParsedYargs;
/**
 * 判定選項是否有輸入但沒有值 (Option Input Without Value)：僅適用非 boolean 選項，
 * boolean 以旗標形式輸入、輸入本身即是值故不納入判定；
 * 陣列型的空陣列與字串型的空字串為「沒有值」，
 * 鍵不存在代表使用者沒輸入，回傳 false
 *
 * @param parsed - yargs 解析結果；缺省時無從判定，回傳 false
 * @param option - 要判定的選項名 (Option Name)
 */
export declare function hasOptionInputWithoutValue(parsed: IRunParsedYargs | undefined, option: keyof IRunParsedYargs): boolean;
export {};
