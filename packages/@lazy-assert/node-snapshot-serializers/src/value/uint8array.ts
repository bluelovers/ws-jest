import type { ISerializeHookFn } from '../hook';

/**
 * Uint8Array 美化輸出 (Pretty Print) 的選項
 */
export interface IUint8ArrayPrettyOptions
{
	/** 每行輸出的位元組數 (Bytes per Line)，僅支援 8 與 16，預設 16 */
	lineBreak?: 8 | 16;
	/**
	 * 是否在每行開頭加上 `N: ` 前綴，預設不顯示
	 *
	 * N 為該行起始的位元組偏移量 (Byte Offset)，以兩位小寫 hex 表示，例如 `10: 01 02`
	 */
	index?: boolean;
}

/**
 * 將 Uint8Array（含 `Buffer` 子類）轉為以空格分隔的十六進位 (Hex) 美化字串
 *
 * 位元組固定以兩位小寫 hex 表示；依 `lineBreak` 每行切分，
 * `index` 啟用時行首附加該行起始的位元組偏移量
 *
 * @param value - 目標位元組序列
 * @param options - 分行與 index 顯示選項，可省略
 * @returns 以換行分隔的 hex 字串，空序列回傳空字串
 *
 * @example
 * _uint8ArrayStringify(Uint8Array.from([0x01, 0xab]))
 * // '01 ab'
 *
 * @example
 * _uint8ArrayStringify(Uint8Array.from([0x01, 0xab]), { index: true })
 * // '00: 01 ab'
 */
export function _uint8ArrayStringify(value: Uint8Array, options?: IUint8ArrayPrettyOptions): string
{
	const { lineBreak = 16, index = false } = options ?? {};

	const lines: string[] = [];

	/**
	 * 以 `lineBreak` 為步長切段：
	 * 段起點 `offset` 同時是該行的位元組偏移量，`index` 前綴直接取用，
	 * 免去另以行計數器換算
	 */
	for (let offset = 0; offset < value.length; offset += lineBreak)
	{
		const hex = Array.from(
			value.subarray(offset, offset + lineBreak),
			(byte) => byte.toString(16).padStart(2, '0'),
		).join(' ');

		lines.push(index ? `${offset.toString(16).padStart(2, '0')}: ${hex}` : hex);
	}

	return lines.join('\n');
}

/**
 * 建立 serializers 形式的 Uint8Array 支援
 *
 * 依 `node:test` 的 serializer pipeline 契約，serializer 只會收到最外層的值；
 * 命中 Uint8Array 時轉為美化字串，其餘值原樣放行給下一個 serializer。
 * 選項經建立時綁定，供需要自訂 `lineBreak` / `index` 的呼叫端使用
 *
 * @param options - 美化輸出選項，可省略
 * @returns `(value) => string | unknown` 形式的 serializer
 *
 * @example
 * t.assert.snapshot(buffer, {
 * 	serializers: [_createUint8ArraySerializer({ index: true })],
 * });
 */
export function _createUint8ArraySerializer(options?: IUint8ArrayPrettyOptions)
{
	return (value: unknown) => value instanceof Uint8Array ? _uint8ArrayStringify(value, options) : value;
}

/**
 * 以預設選項（每行 16、不顯示 index）建立的 Uint8Array serializer
 *
 * @example
 * t.assert.snapshot(buffer, { serializers: [_uint8ArraySerializer] });
 */
export const _uint8ArraySerializer = _createUint8ArraySerializer();

/**
 * 還原 hook 節點上的位元組來源 (Bytes Source)
 *
 * `JSON.stringify` 會先執行 `toJSON()` 再呼叫 replacer，
 * `Buffer` 因此在進 hook 前已變成 `{ type: 'Buffer', data: [...] }`；
 * 此處還原該形狀，使巢狀 `Buffer` 與 `Uint8Array` 走同一條美化路徑
 *
 * @param value - replacer 收到的節點值
 * @returns 位元組序列；非 Uint8Array、亦非 Buffer 的 JSON 形狀時回傳 `undefined`
 */
function _uint8ArrayFromHookValue(value: unknown): Uint8Array | undefined
{
	if (value instanceof Uint8Array)
	{
		return value;
	}

	/**
	 * `Buffer` 的 `toJSON()` 產物特徵：`type` 為 `'Buffer'`、`data` 為數值陣列；
	 * 命中即還原為 `Uint8Array`，讓後續格式化邏輯只面對單一型別
	 */
	if (typeof value === 'object' && value !== null)
	{
		const candidate = value as { type?: unknown, data?: unknown };

		if (candidate.type === 'Buffer' && Array.isArray(candidate.data))
		{
			return Uint8Array.from(candidate.data as number[]);
		}
	}
}

/**
 * 建立 hook 形式的 Uint8Array 支援：由 `_stringify` 的 replacer 逐節點 (Per-node) 攔截，
 * 巢狀結構中的 `Uint8Array` 與 `Buffer` 同樣會被轉成美化字串
 *
 * 命中時以 `{ newValue: 美化字串, stop: true }` 回傳：
 * 位元組序列是葉節點，轉成字串後即由 `JSON.stringify` 直接輸出，不再往下走訪
 *
 * @param options - 美化輸出選項，可省略
 * @returns 逐節點介入的 serialize hook
 *
 * @example
 * t.assert.snapshot(obj, createSnapshotStringify({
 * 	hooks: _createUint8ArraySerializeHook({ lineBreak: 8 }),
 * }));
 * // "bytes": "00 01 ...\n08 09 ..."
 */
export function _createUint8ArraySerializeHook(options?: IUint8ArrayPrettyOptions): ISerializeHookFn
{
	return (value) =>
	{
		const bytes = _uint8ArrayFromHookValue(value);

		if (bytes)
		{
			return {
				newValue: _uint8ArrayStringify(bytes, options),
				stop: true,
			};
		}
	};
}

/**
 * 以預設選項（每行 16、不顯示 index）建立的 Uint8Array serialize hook
 *
 * @example
 * t.assert.snapshot(obj, createSnapshotStringify({
 * 	hooks: _uint8ArraySerializeHook,
 * }));
 */
export const _uint8ArraySerializeHook = _createUint8ArraySerializeHook();
