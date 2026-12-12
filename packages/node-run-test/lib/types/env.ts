import process from 'node:process';

import { isCI } from 'ci-info';
import { envBool2 } from 'env-bool';

declare global
{
	namespace NodeJS
	{
		interface ProcessEnv
		{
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

/**
 * 讀取布林型 NRT 環境變數 (Read Boolean Env)：未設定時回傳 undefined，
 * 設定值以 envBool2 解析布林語意（1/true/yes/on 等為真值，其餘為假值）
 *
 * @param value - 環境變數字串 (Env String)
 */
function readNrtBooleanEnv(value: string | undefined): boolean | undefined
{
	return value === undefined ? undefined : envBool2(value);
}

/**
 * 判定 interactive 是否可用 (Interactive Availability)：
 * NRT_DISABLE_INTERACTIVE 為最高優先——明確設定時直接決定結果，
 * 覆蓋 CI 與標準輸入 TTY 的判定；未設定時依 isCI 與 TTY 判定，
 * CI 環境無人回應選單、標準輸入非 TTY 時不可用
 *
 * @returns interactive 可用時為 true
 */
export function isNrtInteractiveAvailable(): boolean
{
	const disabled = readNrtBooleanEnv(process.env.NRT_DISABLE_INTERACTIVE);

	if (disabled !== undefined)
	{
		return !disabled;
	}

	return !isCI && Boolean(process.stdin.isTTY);
}

/**
 * 讀取 stripAnsi 的環境變數設定 (Env Strip Ansi)：
 * 未設定時回傳 undefined 交由呼叫端決定預設值；
 * NRT_STRIP_ANSI 為最高優先，設定時覆蓋 CLI 選項
 *
 * @returns stripAnsi 的生效值；環境變數未設定時為 undefined
 */
export function resolveNrtStripAnsi(): boolean | undefined
{
	return readNrtBooleanEnv(process.env.NRT_STRIP_ANSI);
}
