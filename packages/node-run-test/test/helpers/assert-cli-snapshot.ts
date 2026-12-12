/// <reference types="node" />
import type { TestContext } from 'node:test';

import type { IRunParsedYargs } from '../../lib/yargs-setting';

/**
 * 解析狀態觀察選項 (Parse State Option)：指定要觀察的 yargs 選項與其解析結果，
 * 用以在快照中區分「有輸入但沒有值」與「沒輸入」
 */
export interface IAssertCliParseStateOptions
{
	/** yargs 解析結果 (Parsed Argv) */
	parsed: IRunParsedYargs;
	/**
	 * 觀察目標選項 (Observed Option)：有輸入時其鍵存在於解析結果，
	 * 沒輸入時該鍵不出現
	 */
	option: keyof IRunParsedYargs;
}

/** CLI 快照斷言選項 (Cli Snapshot Option)：以選項啟用對應欄位的快照 */
export interface IAssertCliSnapshotOptions
{
	/** 實際轉發給 runner 的序列 (Forwarded Argv)：始終納入快照 */
	argv: readonly string[];
	/**
	 * 解析狀態 (Parse State)：傳入時納入解析結果的鍵清單、
	 * 觀察選項的鍵存在性與其解析值
	 */
	parseState?: IAssertCliParseStateOptions;
}

/**
 * 斷言 CLI 轉發命令列快照 (Assert Cli Snapshot)：
 * 依傳入選項組裝快照欄位後交由測試框架比對，未啟用的選項不出現於快照
 *
 * @param t - 測試上下文 (Test Context)
 * @param options - 快照欄位開關 (Snapshot Field Option)
 */
export function assertCliSnapshot(t: TestContext, options: IAssertCliSnapshotOptions): void
{
	const payload: Record<string, unknown> = {};

	/**
	 * 解析狀態欄位居前：鍵清單可看出 yargs 收取了哪些選項，
	 * 鍵存在性與解析值則判定該選項是「有輸入但沒有值」還是「沒輸入」
	 */
	if (options.parseState !== undefined)
	{
		const { parsed, option } = options.parseState;

		payload.keys = Object.keys(parsed);
		payload.key_exists = option in parsed;
		payload.parsed = parsed[option];
	}

	payload.argv = options.argv;

	t.assert.snapshot(payload);
}
