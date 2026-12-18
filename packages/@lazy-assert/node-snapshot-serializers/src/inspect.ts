import { InspectOptions } from 'util';
import type { ITSRequiredWith } from 'ts-type';

import { ISetGlobalSnapshotSerializersOptions } from './types';

// export function _nodeSnapshotInspect(value: unknown): string
// {
// 	return inspect(value, {
// 		depth: Infinity,
// 		compact: false,
// 		sorted: true,
// 	});
// }

/**
 * 移除 `util.inspect` 輸出開頭的 `<ref *n>` 外部參照 (Outer Reference) 標記
 *
 * 該標記只會出現在循環結構的根物件，移除後可讓同一組結構的快照
 * 不因是否有此標記而產生差異
 *
 * @param inspectResult - `util.inspect` 產生的字串
 * @returns 移除標記後的字串
 *
 * @example
 * _nodeInspectResultNoOuterRef('<ref *1> { a: 1 }') // '{ a: 1 }'
 */
export function _nodeInspectResultNoOuterRef(inspectResult: string): string
{
	return inspectResult.replace(/^\<ref \*\d\> (?=\{)/, '');
}

/**
 * 將任意 inspect 風格函式 (Inspect Function) 包裝成快照 serializer 可用的格式
 *
 * 套用 `_nodeInspectOptions()` 的預設值並移除 `<ref *n>` 標記，
 * 使輸出不帶顏色且深度不受限，快照結果保持穩定
 *
 * @param fn - inspect 風格函式，例如 `util.inspect`
 * @param inspectOptions - 覆寫預設的 inspect 選項
 * @returns `(value) => string` 形式的 serializer，可放入 `serializers` 陣列
 *
 * @example
 * import { inspect } from 'util';
 *
 * t.assert.snapshot(obj, {
 * 	serializers: [
 * 		_nodeSnapshotInspectFnWrapper(inspect),
 * 	],
 * });
 */
export function _nodeSnapshotInspectFnWrapper(fn: (value: unknown, options?: InspectOptions) => string,
	inspectOptions?: InspectOptions,
)
{
	/**
	 * 選項只在包裝時合併一次，
	 * 回呼沿用同一批設定，避免每次序列化重複合併
	 */
	inspectOptions = _nodeInspectOptions(inspectOptions);

	return (value: unknown) =>
	{
		/**
		 * 移除輸出開頭的 `<ref *n>` 標記後再回傳，
		 * 讓快照內容不因根物件是否帶外部參照 (Outer Reference) 而不同
		 */
		return _nodeInspectResultNoOuterRef(fn(value, inspectOptions));
	};
}

/**
 * 合併快照用途的 `InspectOptions` 預設值
 *
 * 預設展開全部深度、非緊湊 (Compact)、依鍵名排序且不輸出顏色，
 * 讓快照輸出不受終端機寬度與屬性走訪順序影響
 *
 * @param inspectOptions - 使用者提供的覆寫值
 * @returns 合併後的選項
 */
export function _nodeInspectOptions(inspectOptions?: InspectOptions): InspectOptions
{
	return {
		depth: Infinity,
		compact: false,
		sorted: true,
		colors: false,
		...inspectOptions,
	};
}

/**
 * 以 inspect 格式註冊 (Register) 全域預設快照 serializers
 *
 * `inspect` 先經 `_nodeSnapshotInspectFnWrapper()` 包裝（套用預設 `InspectOptions`、
 * 移除 `<ref *n>` 標記）後排入 pipeline 末尾產生最終字串；
 * `snapshotOptions.serializers` 排在前方先做前置轉換。
 * inspect 格式原生支援循環引用 (Circular Reference)，此路徑不經過 `_stringify`
 *
 * @param options - `snapshot` 模組、inspect 函式（`inspect` 為必填）與可選的快照／inspect 選項
 * @returns 註冊用的 `serializers` 與包裝後的 `inspectFn`，供單獨呼叫或除錯
 *
 * @example
 * import { snapshot } from 'node:test';
 * import { inspect } from 'node:util';
 *
 * setGlobalSnapshotSerializersWithInspect({
 * 	snapshot,
 * 	inspect,
 * });
 *
 * t.assert.snapshot(obj); // inspect 格式輸出，開頭無 `<ref *n>`
 */
export function setGlobalSnapshotSerializersWithInspect(options: ITSRequiredWith<ISetGlobalSnapshotSerializersOptions, 'inspect'>)
{
	const inspectFn = _nodeSnapshotInspectFnWrapper(options.inspect, options?.inspectOptions);
	const serializers = [
		...(options.snapshotOptions?.serializers ?? []),
		inspectFn,
	];
	options.snapshot.setDefaultSnapshotSerializers(serializers);

	return { serializers, inspectFn };
}
