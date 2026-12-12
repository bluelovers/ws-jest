import process from 'node:process';

import { EnumRunMode, IRunParsedYargs } from './yargs-setting';
import { ITSRequiredWith } from 'ts-type';

/**
 * 決定最終值與預設值 (Resolve Final Values)：顯式或已決定值優先，
 * 未決定值（undefined）一律於此補上預設值
 *
 * @param parsed - yargs 解析結果 (Parsed Argv)
 * @param decidedMode - resolveMode 已決定的模式；取消或非互動環境時為 undefined
 * @returns cwd 與 mode 已修正的解析結果
 */
export function resolveRunOptions(parsed: IRunParsedYargs, decidedMode?: EnumRunMode): ITSRequiredWith<IRunParsedYargs, 'cwd' | 'mode'>
{
	return {
		...parsed,
		cwd: parsed.cwd ?? process.cwd(),
		mode: decidedMode ?? EnumRunMode.node,
	};
}
