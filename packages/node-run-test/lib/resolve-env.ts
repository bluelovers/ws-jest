import { existsSync, readFileSync } from 'node:fs';
import process from 'node:process';

import { parse } from 'dotenv';
import { globSearch } from 'glob-search';

import { IRunParsedYargs } from './yargs-setting';
import path from 'node:path';

/**
 * 以 dotenv 語意套用環境檔 (Env File) 鍵值：既有環境變數優先，檔案僅補充未定義的鍵
 */
function applyEnvFile(target: NodeJS.ProcessEnv, source: Record<string, string>)
{
	for (const [key, value] of Object.entries(source))
	{
		target[key] = value;
	}
}

/**
 * 解析子行程環境變數 (Child Environment)：以 process.env 為基底，
 * 載入 envFile 或自動搜尋的 .env 後，最後以 envVar 明確覆寫；
 * 檔案路徑與 .env 搜尋皆以 parsed.cwd 為基底
 * envFile 存在時優先於 findEnv，且檔案缺失直接拋錯
 */
export async function resolveEnv(parsed: IRunParsedYargs): Promise<NodeJS.ProcessEnv>
{
	return resolveEnvCore(parsed, process.env);
}

export async function resolveEnvCore(parsed: IRunParsedYargs, env: NodeJS.ProcessEnv): Promise<NodeJS.ProcessEnv>
{
	env = { ...env };

	const cwd = parsed.cwd ?? process.cwd();

	if (parsed.envFile)
	{
		const envFilePath = path.resolve(cwd, parsed.envFile);

		/**
		 * 指定檔案缺失時立即中止，避免設定被靜默忽略
		 */
		if (!existsSync(envFilePath))
		{
			throw new Error(`env file not found: ${envFilePath}`);
		}

		applyEnvFile(env, parse(readFileSync(envFilePath)));
	}
	else if (parsed.findEnv)
	{
		/**
		 * 找不到 .env 屬正常情形，關閉空結果丟錯以取得空清單
		 */
		let { value, cwd: searchCwd } = await globSearch([
			'.env',
			'.env.local',
		], {
			cwd,
			disableThrowWhenEmpty: true,
		});

		if (value.length && value[0] !== '.env')
		{
			value = value.reverse();
		}

		for (const file of value)
		{
			const filePath = path.resolve(searchCwd, file);
			applyEnvFile(env, parse(readFileSync(filePath)));
		}
	}

	/**
	 * 依輸入順序逐筆套用，後出現的 envVar 覆蓋先出現者
	 */
	for (const envVar of parsed.envVar ?? [])
	{
		/**
		 * 以第一個 = 分隔鍵值；envVar 為最高覆寫來源
		 */
		const eqIndex = envVar.indexOf('=');

		if (eqIndex < 1)
		{
			throw new Error(`invalid envVar, expected key=value: ${envVar}`);
		}

		env[envVar.slice(0, eqIndex)] = envVar.slice(eqIndex + 1);
	}

	return env;
}
