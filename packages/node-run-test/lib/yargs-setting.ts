
import { Argv } from 'yargs';
import yargs from 'yargs';

import { IYargsSync } from '@yarn-tool/types';

/** 本 CLI 自有選項鍵 (Own Option Keys)，轉發前須自原始參數中剝除 */
const OWN_OPTION_KEYS = ['cwd', 'mode'] as const;

export function setupToYargs<T>(yargs: Argv<T>)
{
	const _return = yargs
		.option('cwd', {
			string: true,
		})
		.option('mode', {
			string: true,
			choices: ['node', 'tsx'] as const,
		})
	;

	return _return as any as IYargsSync<typeof _return>
}

/**
 * 以 yargs 解析自有選項；未知參數 (Unknown Args) 不在此處判斷，
 * 轉發所需的原始 token 序列一律取自 stripOwnArgs
 */
export function parseCliArgs(args: readonly string[])
{
	return setupToYargs(
		yargs([...args])
			.parserConfiguration({
				'camel-case-expansion': false,
				'unknown-options-as-args': true,
			})
			.help(false)
			.version(false),
	).parseSync();
}

/**
 * 剝除自有選項 (含 `--key value` 與 `--key=value` 兩種形式)，
 * 其餘 token 相對順序與字面原樣保留，供標準順序改寫與轉發
 */
export function stripOwnArgs(args: readonly string[]): string[]
{
	const restArgs: string[] = [];

	for (let i = 0; i < args.length; i++)
	{
		const token = args[i];

		/**
		 * 分離形式須連同值一併跳過，否則殘留的值會被誤判為測試 pattern
		 */
		if (OWN_OPTION_KEYS.includes(token.slice(2) as (typeof OWN_OPTION_KEYS)[number]) && token.startsWith('--'))
		{
			i++;
			continue;
		}

		if (OWN_OPTION_KEYS.some(key => token.startsWith(`--${key}=`)))
		{
			continue;
		}

		restArgs.push(token);
	}

	return restArgs;
}
