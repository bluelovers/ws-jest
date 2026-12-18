import { test, type TestContext } from 'node:test';
import { inspect } from 'util';
import { assertSnapshotWithInspect, createSnapshotStringifyWithInspect } from '../src';

/** inspect 形式的共用快照選項，各測試共用同一份建立結果 */
const __inspectSnapshotOptions = createSnapshotStringifyWithInspect({ inspect });

/**
 * inspect 形式原生支援 symbol 鍵
 *
 * `JSON.stringify` 會直接省略 symbol 鍵，
 * inspect 則保留 symbol 鍵並以 `Symbol(tag):` 顯示
 *
 * @example
 * // snapshot:
 * // {
 * //   Symbol(tag): 'symbol value',
 * //   a: 1
 * // }
 */
test('inspect natively supports symbol keys', (t: TestContext) => {
	const value = {
		a: 1,
		[Symbol('tag')]: 'symbol value',
	};

	t.assert.match(__inspectSnapshotOptions._stringify(value), /Symbol\(tag\): 'symbol value'/);

	t.assert.snapshot(value, __inspectSnapshotOptions);
});

/**
 * inspect 形式原生支援 RegExp
 *
 * 巢狀的 RegExp 以字面表示輸出；
 * `JSON.stringify` 路徑即使搭配 `_regexpSerializer`，未經 hook 攔截的節點仍會輸出 `{}`
 *
 * @example
 * // snapshot: pattern: /node:test/gi
 */
test('inspect natively supports regexp', (t: TestContext) => {
	const value = {
		pattern: /node:test/gi,
	};

	t.assert.match(__inspectSnapshotOptions._stringify(value), /\/node:test\/gi/);

	t.assert.snapshot(value, __inspectSnapshotOptions);
});

/**
 * inspect 形式原生支援循環引用 (Circular Reference)
 *
 * 循環節點以 `[Circular *1]` 標記，
 * 開頭的 `<ref *n>` 外部參照 (Outer Reference) 標記經 `_nodeSnapshotInspectFnWrapper()` 移除
 *
 * @example
 * // snapshot: self: [Circular *1]
 */
test('inspect natively supports circular references', (t: TestContext) => {
	const value: any = { a: 1 };
	value.self = value;

	const result = __inspectSnapshotOptions._stringify(value);

	t.assert.match(result, /self: \[Circular \*1\]/);
	t.assert.doesNotMatch(result, /^<ref/);

	t.assert.snapshot(value, __inspectSnapshotOptions);
});

/**
 * inspect 形式原生支援 Map／Set／BigInt
 *
 * `JSON.stringify` 會將 Map／Set 輸出為 `{}`、遇到 BigInt 直接拋錯，
 * inspect 則保留其結構與字面表示
 *
 * @example
 * // snapshot 含 map: Map(1) { 'key' => 'value' }、set: Set(2) { 1, 2 }、big: 10n
 * // （`compact: false` 預設下為多行輸出）
 */
test('inspect natively supports map, set and bigint', (t: TestContext) => {
	const value = {
		map: new Map([['key', 'value']]),
		set: new Set([1, 2]),
		// @ts-ignore
		big: 10n,
	};

	const result = __inspectSnapshotOptions._stringify(value);

	t.assert.match(result, /Map\(1\) \{\s+'key' => 'value'\s+\}/);
	t.assert.match(result, /Set\(2\) \{\s+1,\s+2\s+\}/);
	t.assert.match(result, /big: 10n/);

	t.assert.snapshot(value, __inspectSnapshotOptions);
});

/**
 * inspect 形式原生支援 Buffer
 *
 * `JSON.stringify` 會將 Buffer 輸出為 `{ "type": "Buffer", "data": [...] }`，
 * inspect 則以 `<Buffer ...>` 十六進位表示
 *
 * @example
 * // snapshot: <Buffer 6e 6f 64 65 3a 74 65 73 74>
 */
test('inspect natively supports buffer', (t: TestContext) => {
	const value = Buffer.from('node:test');

	t.assert.match(__inspectSnapshotOptions._stringify(value), /<Buffer 6e 6f 64 65 3a 74 65 73 74>/);

	t.assert.snapshot(value, __inspectSnapshotOptions);
});

/**
 * `assertSnapshotWithInspect()` 以綁定 (Bound) 形式建立 inspect 斷言
 *
 * 共用選項在建立時轉換一次，回傳的函式直接對快照；
 * 此處以同時含 symbol 鍵、RegExp 與循環引用的結構展示其輸出
 *
 * @example
 * const snapshot = assertSnapshotWithInspect(t, { inspect });
 * snapshot(obj);
 */
test('assertSnapshotWithInspect bound assertion', (t: TestContext) => {
	const snapshot = assertSnapshotWithInspect(t, { inspect });

	const value: any = {
		[Symbol('tag')]: 'symbol value',
		pattern: /node:test/gi,
	};
	value.self = value;

	snapshot(value);
});
