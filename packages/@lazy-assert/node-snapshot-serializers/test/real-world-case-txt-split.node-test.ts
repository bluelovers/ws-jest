import { test, type TestContext } from 'node:test';
import {
	_regexpSerializeHook,
	_uint8ArraySerializeHook,
	createSnapshotStringify,
	type ISerializeHookFn,
} from '../src';

/** 模擬輸出路徑所屬的機器根目錄，快照前由 hook 正規化為統一佔位 */
const _machineRoot = 'C:/Users/ci/workspaces/ws-jest';

/**
 * 實際應用案例 (Real-world Case)：txt-split 章節切分輸出的快照
 *
 * 對照 `docs/real-world-case-txt-split.md`：以 hook 鏈逐節點 (Per-node) 解決
 * RegExp 退化、環境相依路徑與大體積全文三個問題，
 * 並同時涵蓋已實作的 value type（RegExp 與 Uint8Array / Buffer）
 */
test('real-world-case txt-split', () => {

	/**
	 * 未注入 hooks 的基準輸出：三個問題同時顯現——
	 * RegExp 退化為 `{}`、`Buffer` 輸出其 JSON 形狀、
	 * 絕對路徑與章節全文原樣寫入快照
	 *
	 * @example
	 * // snapshot: "r": {}、"checksum": { "type": "Buffer", "data": [...] }、"txt": "（輸入全文）"
	 */
	test('without hooks degrades value types', (t: TestContext) => {
		t.assert.snapshot(_createTxtSplitFixture(), createSnapshotStringify());
	});

	/**
	 * 內建 value type hooks：RegExp 轉 `/source/flags` 字面字串、
	 * `Buffer` 轉十六進位字串陣列；路徑與全文問題仍維持原樣，
	 * 與基準輸出對照可看出 value type hooks 的單獨效果
	 *
	 * @example
	 * // snapshot: "r": "/^\\s*(?:ˋ)?.../gimu"、"checksum": ["de ad be ef"]
	 */
	test('value type hooks preserve regexp and buffer', (t: TestContext) => {
		t.assert.snapshot(_createTxtSplitFixture(), createSnapshotStringify({
			hooks: [
				_regexpSerializeHook,
				_uint8ArraySerializeHook,
			],
		}));
	});

	/**
	 * 完整 hook 鏈（案例形態）：內建 value type hooks 之後接自訂 redact hook，
	 * 路徑正規化為 `<workspaces-root>`、輸入全文與章節內容置換為佔位，
	 * 快照跨環境可重現且體積可控
	 *
	 * @example
	 * // snapshot: "file": "<workspaces-root>/packages/..."、"txt": "<txt>"、"00010_...": "<content>"
	 */
	test('full hook chain redacts paths and contents', (t: TestContext) => {
		t.assert.snapshot(_createTxtSplitFixture(), createSnapshotStringify({
			hooks: [
				_regexpSerializeHook,
				_uint8ArraySerializeHook,
				_txtSplitRedactHook,
			],
		}));
	});

});

/**
 * 案例的自訂 redact hook：
 *
 * - `options` 節點：`file` / `dirname` / `outDir` 經 `_normalizePathForSnapshot()`
 *   正規化為 `<workspaces-root>`，輸入全文 `txt` 以 `<txt>` 取代
 * - `data` 節點：所有章節全文以 `<content>` 取代
 *
 * 以 `key` 判斷而非 `'file' in value`：根節點同樣含有 `data` 鍵，
 * 依鍵名命中才不會在根節點就誤整棵改寫
 */
const _txtSplitRedactHook: ISerializeHookFn = (value, key) =>
{
	if (key === 'options' && value && typeof value === 'object')
	{
		const options = { ...(value as Record<string, unknown>) };

		options.file = _normalizePathForSnapshot(options.file as string);
		options.dirname = _normalizePathForSnapshot(options.dirname as string);
		options.outDir = _normalizePathForSnapshot(options.outDir as string);
		options.txt = '<txt>';

		return { newValue: options };
	}

	if (key === 'data' && value && typeof value === 'object')
	{
		const data = value as Record<string, Record<string, unknown>>;

		return {
			newValue: Object.fromEntries(
				Object.entries(data).map(([folder, chapters]) => [
					folder,
					Object.fromEntries(
						Object.keys(chapters).map((name) => [name, '<content>']),
					),
				]),
			),
		};
	}
};

/**
 * 將路徑中的機器根目錄替換為 `<workspaces-root>` 佔位，
 * 使絕對路徑不因工作區位置不同而變動
 *
 * @param pathname - 待正規化的絕對路徑
 * @returns 正規化後的路徑
 */
function _normalizePathForSnapshot(pathname: string)
{
	return pathname.replace(_machineRoot, '<workspaces-root>');
}

/**
 * 建立模擬 `autoFile()` 輸出的測試用物件：
 * `options` 內含絕對路徑、章節 RegExp 與 `Buffer` 驗證碼，
 * `data` 為章節全文對應，`ls` 為輸出檔案清單
 *
 * @returns 案例結構的完整輸出
 */
function _createTxtSplitFixture() {
	return {
		options: {
			file: `${_machineRoot}/packages/txt-split/test/res/八男1-151.txt`,
			dirname: `${_machineRoot}/packages/txt-split/test/res`,
			outDir: `${_machineRoot}/packages/txt-split/test/res/out/八男1-151`,
			indexPadLength: 5,
			chapter: {
				r: /^\s*(?:ˋ)?(第\d+[䛡話话](?!完)|番外[〇零一二三四五六七八九十\d]+)[ 　]*([^\n]*)\n+/gimu,
			},
			ix: 182,
			txt: '第一話　【突然醒來……。】\n\n　某天醒來……（輸入全文）',
			checksum: Buffer.from([0xde, 0xad, 0xbe, 0xef]),
		},
		data: {
			'00000_unknow': {
				'00010_第一話　【突然醒來……。】': '（章節全文）',
				'00020_第二話　【半醒中瞭解現在的自己】': '（章節全文）',
			},
		},
		ls: [
			'00000_unknow/00010_第一話　【突然醒來……。】.txt',
		],
	};
}
