# 實際應用案例：txt-split 章節切分快照 (Real-world Case: txt-split Snapshot)

> 案例來源：`ws-node-novel` 專案
> - 測試：`packages/txt-split/test/demo.node-test.ts`
> - 快照：`packages/txt-split/test/demo.node-test.ts.snapshot`

## 案例背景 (Background)

`txt-split` 以 `autoFile()` 將小說純文字檔自動切分為數百個章節，回傳值同時包含：

- `options` — 輸入設定，內含**絕對路徑**與章節比對用的 **RegExp** 規則
- `data` — 分類資料夾與章節對應的**全文內容**
- `ls` — 相對路徑的輸出檔案清單

直接對此結構執行 `t.assert.snapshot()` 會遇到三個問題：

| 問題 | 說明 |
| :--- | :--- |
| RegExp 退化 | `JSON.stringify` 遇到 RegExp 會輸出 `{}`，章節規則的比對語意完全遺失 |
| 路徑隨環境異動 | 絕對路徑因機器、工作區位置不同而變動，快照必然失敗 |
| 快照體積爆炸 | 數百個章節全文寫入快照，diff 不可讀且難以維護 |

案例以 `createSnapshotStringify({ hooks: [...] })` 的逐節點 (Per-node) hook 鏈一次解決三個問題。

## 測試程式碼 (Test Code)

```ts
import { createSnapshotStringify, _regexpSerializeHook } from '@lazy-assert/node-snapshot-serializers';
import { _normalizePathForSnapshot } from '../../../test/lib/normalizePathForSnapshot';

t.assert.snapshot(output, createSnapshotStringify({
	hooks: [
		_regexpSerializeHook,
		(value: unknown) =>
		{
			if (!value || typeof value !== 'object') return;

			if ('file' in value)
			{
				let options = value as any as Awaited<ReturnType<typeof autoFile>>["options"];

				options.file = _normalizePathForSnapshot(options.file);
				options.dirname = _normalizePathForSnapshot(options.dirname);
				options.outDir = _normalizePathForSnapshot(options.outDir);

				options['txt'] = '<txt>';

				return { newValue: options };
			}
			else if ('data' in value)
			{
				// 將每個章節的全文置換為 '<content>' 佔位
				// ...
				return { newValue: value };
			}
		}
	],
}));
```

## 快照結果 (Snapshot)

```js
exports[`demo 1`] = `
{
  "options": {
    "file": "<workspaces-root>/packages/txt-split/test/res/八男1-151.txt",
    "dirname": "<workspaces-root>/packages/txt-split/test/res",
    "outDir": "<workspaces-root>/packages/txt-split/test/res/out/八男1-151",
    "indexPadLength": 5,
    "chapter": {
      "r": "/^\\s*(?:ˋ)?(第\\d+[䛡話话](?!完)|...)[ 　]*([^\\n]*)\\n(?:)?\\n*/gimu"
    },
    "ix": 182,
    "txt": "<txt>"
  },
  "data": {
    "00000_unknow": {
      "00010_第一話　【突然醒來……。】": "<content>",
      "00020_第二話　【第二話 半醒中瞭解現在的自己】": "<content>"
    }
  },
  "ls": [
    "00000_unknow/00010_第一話　【突然醒來……。】.txt"
  ]
}
`;
```

## Hook 鏈的逐節點改寫 (Per-node Hook Chain)

hooks 以陣列形式依序傳入，`_stringify` 的 replacer 對**每個節點**依序呼叫；hook 回傳 `newValue` 即以改寫後的值取代該節點，回傳 `undefined` 則不介入、交棒下一個 hook。

| 順序 | Hook | 攔截對象 | 效果 |
| :--- | :--- | :--- | :--- |
| 1 | `_regexpSerializeHook` | RegExp 節點（如 `chapter.r`） | 轉為 `/source/flags` 字面字串，保留章節規則語意 |
| 2 | 自訂 hook `'file' in value` 分支 | `options` 節點 | 絕對路徑經 `_normalizePathForSnapshot` 正規化為 `<workspaces-root>`，並以 `<txt>` 取代輸入全文 |
| 3 | 自訂 hook `'data' in value` 分支 | `data` 節點 | 所有章節全文置換為 `<content>` 佔位 |

三者共同達成的案例概念：

- **路徑正規化 (Path Normalization)** — 環境相依的絕對路徑轉為統一佔位，快照跨機器可重現。
- **內容遮罩 (Content Redaction)** — 以 `<content>` / `<txt>` 佔位取代大體積或易變內容，控制快照 diff 的可讀性。
- **逐節點改寫 (Per-node Rewrite)** — 巢狀節點不會經過 pipeline 的使用者 serializers，只能由 hooks 攔截（見 README 的 Serializers Pipeline 說明）。

## 對應 API

- `createSnapshotStringify(options?)` — 建立含自訂 `hooks` 的快照選項
- `_regexpSerializeHook` — 內建 RegExp 序列化 hook
- `ISerializeHookFn` — 自訂 hook 型別，回傳 `{ newValue, stop?, skip? }` 或 `undefined`

相關章節：README 的 [Per-node Hooks](../README.md#per-node-hooks) 與 [Serializers Pipeline](../README.md#serializers-pipeline)。
