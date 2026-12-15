import { test, type TestContext } from 'node:test';
import { _regexpSerializeHook, _regexpSerializer, _regexpStringify, createSnapshotStringify } from '../../src';

/** 快照共用選項：以本套件的 JSON 格式輸出，固定 2 空格縮排 */
const safeAssertSnapshotOptions = createSnapshotStringify();

/**
 * RegExp 值型別 (Value Type) 的序列化覆蓋：
 * 字面字串轉換、serializers pipeline 與逐節點 hook 三種入口
 */
test('value-type regexp', () => {

	/**
	 * `_regexpStringify` 直接輸出 `/source/flags` 字面表示
	 *
	 * @example
	 * // snapshot: /node:test/gi、/\d+/u
	 */
	test('_regexpStringify outputs literal notation', (t: TestContext) => {
		t.assert.strictEqual(_regexpStringify(/node:test/gi), '/node:test/gi');
		t.assert.snapshot(_regexpStringify(/\d+/u));
	});

	/**
	 * serializers 形式：pipeline 只收到最外層值，
	 * RegExp 轉為字面字串後交給後續 serializer 輸出
	 *
	 * @example
	 * t.assert.snapshot(re, { serializers: [_regexpSerializer] });
	 */
	test('regexp with serializers', (t: TestContext) => {
		t.assert.snapshot(/node:test/gi, {
			serializers: [
				_regexpSerializer,
			],
		});
	});

	/**
	 * 串接 `createSnapshotStringify`，由 `_stringify` 以 JSON 格式收尾
	 *
	 * @example
	 * // snapshot: "/createSnapshotStringify/i"
	 */
	test('regexp with pipeline _regexpSerializer', (t: TestContext) => {
		t.assert.snapshot(/createSnapshotStringify/i, createSnapshotStringify({
			serializers: [
				_regexpSerializer,
			],
		}));
	});

	/**
	 * hook 形式：巢狀結構中的 RegExp 逐節點轉成字面字串，
	 * 未經 hook 時 `JSON.stringify` 會輸出 `{}`
	 *
	 * @example
	 * // snapshot: "pattern": "/node:test/gi"、"deep": "/\\d+/u"
	 */
	test('nested regexp with hook _regexpSerializeHook', (t: TestContext) => {
		t.assert.snapshot(_createRegExpFixture(), createSnapshotStringify({
			hooks: _regexpSerializeHook,
		}));
	});

});

/**
 * 建立含巢狀 RegExp 葉節點的測試用物件，供 hook 快照驗證逐節點改寫
 */
function _createRegExpFixture() {
	return {
		pattern: /node:test/gi,
		nested: {
			deep: /\d+/u,
		},
	};
}
