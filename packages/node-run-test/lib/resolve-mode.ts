import process from 'node:process';
// @ts-ignore
import * as p from '@clack/prompts';

import { EnumRunMode } from './yargs-setting';

/**
 * 決定執行模式 (Execution Mode)：顯式選項優先，缺省時於互動式終端 (TTY) 詢問，
 * 非互動環境直接採預設值以免阻塞 CI
 */
export async function resolveMode(explicitMode?: string): Promise<EnumRunMode>
{
	/**
	 * yargs 的 `choices` 已於解析期攔截非法值，
	 * 此處僅負責區分「未指定」並收窄為 enum 型別
	 */
	if (explicitMode === EnumRunMode.node || explicitMode === EnumRunMode.tsx)
	{
		return explicitMode;
	}

	if (!process.stdin.isTTY)
	{
		return EnumRunMode.tsx;
	}

	const selectedMode = await p.select({
		message: '選擇執行模式',
		options: [
			{ label: EnumRunMode.node, value: EnumRunMode.node },
			{ label: EnumRunMode.tsx, value: EnumRunMode.tsx },
		],
	});

	if (p.isCancel(selectedMode))
	{
		return EnumRunMode.node;
	}

	return selectedMode;
}
