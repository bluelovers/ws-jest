# @lazy-assert/node-assert-zod

為 Node.js 原生測試 (node:test) 的 `test.assert` 註冊 Zod Schema 驗證斷言，讓測試中可直接以 `t.assert.matchSchema` / `t.assert.partialMatchSchema` 驗證資料結構，失敗時輸出格式化的 Zod 錯誤 (Zod Error) 並自動收窄 `actual` 型別。

## Installation

```bash
# Using yarn
yarn add @lazy-assert/node-assert-zod

# Using yarn-tool
yarn-tool add @lazy-assert/node-assert-zod
# yt is an alias for yarn-tool
yt add @lazy-assert/node-assert-zod

# Using pnpm
pnpm add @lazy-assert/node-assert-zod

# Using npm
npm install @lazy-assert/node-assert-zod
```

## Usage

### 註冊斷言 / Register Assertions

須於使用 `t.assert.matchSchema` 前呼叫一次 `testAssertRegisterZod()`。

```ts
import { test } from "node:test";
import { z } from "zod";
import testAssertRegisterZod from "@lazy-assert/node-assert-zod";

testAssertRegisterZod();

test('server config', (t) =>
{
	const ConfigSchema = z.object({ port: z.number() });

	t.assert.matchSchema({ port: 3000 }, ConfigSchema);
});
```

### 部分欄位驗證 / Partial Match

`t.assert.partialMatchSchema` 只驗證 `actual` 中實際出現的欄位，巢狀物件亦適用；缺漏欄位不會失敗。

```ts
test('partial config', (t) =>
{
	const ConfigSchema = z.object({
		port: z.number(),
		server: z.object({ host: z.string() }),
	});

	t.assert.partialMatchSchema({ server: {} }, ConfigSchema);
});
```

### 直接呼叫函式 / Direct Function Calls

不經註冊時，可直接呼叫導出函式並傳入測試上下文 `t`。

```ts
import { testMatchSchema, testPartialMatchSchema } from "@lazy-assert/node-assert-zod";

test('direct', (t) =>
{
	const ConfigSchema = z.object({ port: z.number() });

	testMatchSchema(t, { port: 3000 }, ConfigSchema);
});
```

## API

| 成員 | 說明 |
| --- | --- |
| `testAssertRegisterZod()` | 將斷言註冊至 `test.assert`（同時為預設導出） |
| `t.assert.matchSchema(actual, schema, message?)` | 完整欄位驗證，通過後收窄 `actual` 型別 |
| `t.assert.partialMatchSchema(actual, schema, message?)` | 僅驗證 `actual` 出現的欄位（deep partial，支援巢狀） |
| `testMatchSchema(t, actual, schema, message?)` | 不經註冊的完整驗證函式 |
| `testPartialMatchSchema(t, actual, schema, message?)` | 不經註冊的部分驗證函式 |

## Test

```bash
node --run test
```
