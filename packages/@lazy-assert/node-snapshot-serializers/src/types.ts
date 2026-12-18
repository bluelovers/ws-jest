import type { AssertSnapshotOptions, snapshot as snapshotModule } from 'node:test';
import type { ITSRequiredWith, ITSValueOrArrayMaybeReadonly } from 'ts-type';
import { ISerializeHookFn } from './hook';
import { InspectOptions } from 'util';

/**
 * `node:test` 快照選項的擴充 (Snapshot Serializer Options)
 *
 * 在 `AssertSnapshotOptions` 之上增加循環引用 (Circular Reference) 的標籤策略，
 * 與 `createSnapshotStringify()` 搭配使用
 */
export interface IAssertSnapshotOptions extends AssertSnapshotOptions
{
	/** 以 `[Circular *n]` 形式標記重複出現的物件；未啟用時固定輸出 `[Circular]` */
	circularReferenceWithIndex?: boolean;
	/** 自訂循環引用標籤的產生函式，有指定時優先於 `circularReferenceWithIndex` */
	fnLabel?: ICircularReferencesLabelFn;
	/**
	 * 逐節點 (Per-node) 攔截的 serialize hook，可傳入單一函式或陣列（含 readonly）；
	 * 相較 `serializers` 只收到最外層值，hooks 可處理巢狀結構中的節點，
	 * 陣列由 `_handleHookFn()` 依序串接執行
	 */
	hooks?: ITSValueOrArrayMaybeReadonly<ISerializeHookFn>;
}

/**
 * `createSnapshotStringify()` 的回傳值
 *
 * 可直接作為 `t.assert.snapshot(value, options)` 的第二參數；
 * `_stringify` 則保留單獨呼叫、將任意值序列化為字串的入口
 */
export interface ICreateSnapshotResult extends AssertSnapshotOptions
{
	/** 與 `serializers` 陣列內建相同的序列化函式，供單獨呼叫、除錯輸出結果 */
	_stringify: (obj: any) => string;
}

export interface ICreateSnapshotResultInspect extends ICreateSnapshotResult
{
	/** 包裝後的 inspect 函式，可直接作為 serializer 使用 */
	inspectFn: (obj: any) => string;
}

/**
 * inspect 形式 API（`createSnapshotStringifyWithInspect()` / `assertSnapshotWithInspect()`）的選項
 *
 * 由 `ISetGlobalSnapshotSerializersOptions` 去除僅註冊流程使用的 `snapshot`，
 * 並要求 `inspect` 必填而得，避免重複定義同一組欄位
 */
export type ICreateSnapshotInspectOptions = ITSRequiredWith<Omit<ISetGlobalSnapshotSerializersOptions, 'snapshot'>, 'inspect'>;

/**
 * 循環引用追蹤狀態 (Seen Context)
 *
 * 由同一輪序列化共用，序列化結束後即丟棄、不跨快照保留
 */
export interface ISeenCtx
{
	/** 已走訪物件與其首次出現編號的對應，以 `WeakMap` 保存、不阻止垃圾回收 (Garbage Collection) */
	seenCache: WeakMap<object, number>;
	/** 編號計數器，新物件以 `++seenIndex` 取得編號，從 1 起算 */
	seenIndex: number;
	/** 已登記編號的物件數量 */
	seenCount: number;
}

/**
 * 循環引用標籤的產生函式
 *
 * @param value - 物件首次出現時登記的編號
 * @returns 標籤字串；回傳 `undefined` 時該節點會被略過
 */
export type ICircularReferencesLabelFn = (value?: number) => string | undefined;

/**
 * `setGlobalSnapshotSerializers()` 系列的共用選項
 *
 * `inspect` 與 `inspectOptions` 只有 inspect 形式會用到
 */
export interface ISetGlobalSnapshotSerializersOptions
{
	/** `node:test` 匯出的 `snapshot` 模組，用來註冊全域預設 serializers */
	snapshot: typeof snapshotModule;
	/**
	 * 快照選項：`setGlobalSnapshotSerializers()` 整份傳入 `createSnapshotStringify()`；
	 * inspect 形式只取用其中的 `serializers` 排入 pipeline 前段
	 */
	snapshotOptions?: IAssertSnapshotOptions;

	/** inspect 風格函式 (Inspect Function)，例如 `node:util` 的 `inspect`；inspect 形式為必填 */
	inspect?: typeof import('node:util').inspect;
	/** inspect 的覆寫選項，由 `_nodeSnapshotInspectFnWrapper()` 與預設值合併 */
	inspectOptions?: InspectOptions;
}
