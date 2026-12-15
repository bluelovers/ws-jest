import { test, type TestContext } from 'node:test';
import {
	_createUint8ArraySerializeHook,
	_createUint8ArraySerializer,
	_uint8ArraySerializeHook,
	_uint8ArraySerializer,
	_uint8ArrayStringify,
	createSnapshotStringify,
} from '../../src';

/**
 * Uint8Array / Buffer 值型別 (Value Type) 的美化輸出覆蓋：
 * 分行、行首 index、輸出形狀（預設字串陣列 / `array: false` 換行字串）、
 * serializers pipeline 與逐節點 hook
 */
test('value-type uint8array', () => {

	/**
	 * 預設選項：每行 16 個位元組、行首不顯示 index、以字串陣列輸出，
	 * 位元組以兩位小寫 hex 並以空格分隔
	 *
	 * 經 pipeline 由預設 `_uint8ArraySerializer` 收尾，驗證原始 `Uint8Array`
	 * 端到端轉成美化輸出，而非 `JSON.stringify` 的數值鍵物件
	 *
	 * @example
	 * // snapshot: ["00 01 ... 0f", "10 11 ... 1f", "20 21 ... 27"]
	 */
	test('default lineBreak 16 without index', (t: TestContext) => {
		t.assert.snapshot(_createBytesFixture(40), createSnapshotStringify({
			serializers: [
				_uint8ArraySerializer,
			],
		}));
	});

	/**
	 * `lineBreak: 8` 每行改為 8 個位元組，輸出仍為預設的字串陣列
	 *
	 * @example
	 * // snapshot: ["00 01 ... 07", "08 09 ... 0f", ...]
	 */
	test('lineBreak 8', (t: TestContext) => {
		t.assert.snapshot(_uint8ArrayStringify(_createBytesFixture(40), { lineBreak: 8 }));
	});

	/**
	 * `index: true` 每行行首附加起始位元組偏移量 (Byte Offset)，
	 * 以兩位小寫 hex 表示
	 *
	 * @example
	 * // snapshot: ["00: 00 01 ... 07", "08: 08 09 ... 0f", ...]
	 */
	test('index with byte offset', (t: TestContext) => {
		t.assert.snapshot(_uint8ArrayStringify(_createBytesFixture(40), { lineBreak: 8, index: true }));
	});

	/**
	 * `array: false` 以換行分隔的單一字串取代預設的字串陣列，
	 * `lineBreak` 與 `index` 照常生效，空序列回傳空字串
	 *
	 * @example
	 * // snapshot: "00: 00 01 ... 07\n08: 08 09 ... 0f\n..."
	 */
	test('array false joins lines with newline', (t: TestContext) => {
		t.assert.snapshot(_uint8ArrayStringify(_createBytesFixture(40), { lineBreak: 8, index: true, array: false }));
		t.assert.strictEqual(_uint8ArrayStringify(new Uint8Array(0), { array: false }), '');
	});

	/**
	 * 不足一行的序列只輸出單行；空序列依輸出形狀回傳空陣列或空字串
	 *
	 * @example
	 * // snapshot: ["01 ab ff"]、[]
	 */
	test('short and empty bytes', (t: TestContext) => {
		t.assert.snapshot(_uint8ArrayStringify(Uint8Array.from([0x01, 0xab, 0xff])));
		t.assert.snapshot(_uint8ArrayStringify(new Uint8Array(0)));
		t.assert.deepStrictEqual(_uint8ArrayStringify(new Uint8Array(0)), []);
	});

	/**
	 * 預設 serializer 常數：命中 `Buffer` 即轉美化輸出（預設字串陣列），
	 * 其餘值原樣放行給下一個 serializer
	 *
	 * @example
	 * // snapshot: ["de ad be ef"]、"other"
	 */
	test('serializer converts buffer and passes through others', (t: TestContext) => {
		t.assert.snapshot(_uint8ArraySerializer(Buffer.from([0xde, 0xad, 0xbe, 0xef])));
		t.assert.snapshot(_uint8ArraySerializer('other'));
		t.assert.strictEqual(_uint8ArraySerializer(123), 123);
	});

	/**
	 * 建立期綁定選項的 serializer 與 pipeline 收尾搭配，
	 * 字串陣列由 `_stringify` 輸出為 JSON 陣列
	 *
	 * @example
	 * // snapshot: ["00: de ad be ef"]
	 */
	test('pipeline with _createUint8ArraySerializer', (t: TestContext) => {
		t.assert.snapshot(Buffer.from([0xde, 0xad, 0xbe, 0xef]), createSnapshotStringify({
			serializers: [
				_createUint8ArraySerializer({ index: true }),
			],
		}));
	});

	/**
	 * hook 形式：巢狀的 `Buffer` 與 `Uint8Array` 逐節點轉美化輸出，
	 * 預設以字串陣列呈現，每行在快照內各佔一行
	 *
	 * `Buffer` 經 `toJSON()` 先變為 `{ type: 'Buffer', data: [...] }` 才進 replacer，
	 * hook 內建還原該形狀，故兩種型別輸出一致
	 *
	 * @example
	 * // snapshot: "buffer": ["de ad be ef"]、"list": [["01 02 03"]]
	 */
	test('nested buffer and uint8array with hook', (t: TestContext) => {
		t.assert.snapshot(_createBytesFixture(), createSnapshotStringify({
			hooks: _uint8ArraySerializeHook,
		}));
	});

	/**
	 * 建立期綁定選項的 hook：巢狀節點同樣套用 `lineBreak` / `index`
	 *
	 * @example
	 * // snapshot: "buffer": ["00: de ad be ef"]
	 */
	test('nested with _createUint8ArraySerializeHook options', (t: TestContext) => {
		t.assert.snapshot(_createBytesFixture(), createSnapshotStringify({
			hooks: _createUint8ArraySerializeHook({ lineBreak: 8, index: true }),
		}));
	});

	/**
	 * hook 綁定 `array: false`：巢狀節點改以換行分隔的單一字串輸出
	 *
	 * @example
	 * // snapshot: "buffer": "de ad be ef"、"list": ["01 02 03"]
	 */
	test('nested string mode with hook array false', (t: TestContext) => {
		t.assert.snapshot(_createBytesFixture(), createSnapshotStringify({
			hooks: _createUint8ArraySerializeHook({ array: false }),
		}));
	});

});

/**
 * 建立測試用位元組資料：
 *
 * - 傳入 `length` 時回傳值為 `0x00` 起遞增的 `Uint8Array`，供分行／index 快照使用
 * - 未傳入時回傳含巢狀 `Buffer` 與 `Uint8Array` 的物件，供 hook 快照使用
 *
 * @param length - 產生的位元組數
 */
function _createBytesFixture(length?: number) {
	if (typeof length === 'number')
	{
		return Uint8Array.from({ length }, (_, i) => i);
	}

	return {
		buffer: Buffer.from([0xde, 0xad, 0xbe, 0xef]),
		nested: {
			list: [Uint8Array.from([0x01, 0x02, 0x03])],
		},
	};
}
