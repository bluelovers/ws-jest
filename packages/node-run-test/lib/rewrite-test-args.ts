/**
 * 改寫參數順序：`--test` 統一輸出於最前且只出現一次，
 * 開頭的測試 pattern (Test Pattern) 移至結尾，其餘 token 相對順序原樣轉發
 */
export function rewriteTestArgs(args: readonly string[]): string[]
{
	/**
	 * pattern 僅認開頭連續的非選項 token，遇第一個選項即停止；
	 * 其後的 token 可能是選項的值，不得再誤判為 pattern
	 */
	const firstOptionIndex = args.findIndex(token => token.startsWith('-'));
	const splitIndex = firstOptionIndex === -1 ? args.length : firstOptionIndex;
	const patterns = args.slice(0, splitIndex);
	const forwardArgs = args.slice(splitIndex);

	/**
	 * 輸入端的 `--test` 已由 yargs 的虛位選項剝除，不需在此去重
	 */
	return ['--test', ...forwardArgs, ...patterns];
}
