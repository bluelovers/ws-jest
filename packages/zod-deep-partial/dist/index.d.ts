import { z } from 'zod';

/** 深層 Partial 轉換結果型別：ZodArray 轉為元素可選 (Optional)，其餘包裹為可選 */
export type IZodToDeepPartial<T extends z.ZodType> = T extends z.ZodArray<infer U> ? z.ZodArray<z.ZodOptional<U>> : z.ZodOptional<T>;
/**
 * 執行期遞迴 (Recursion) 將 ZodObject 各層欄位轉換為深層可選 (Optional) Schema，
 * ZodArray 元素同步遞迴轉換，ZodOptional／ZodNullable 解包處理後掛回原包裹
 */
export declare function zodToDeepPartial<T extends z.ZodType>(schema: T): IZodToDeepPartial<T>;
/**
 * 僅將第一層轉換為可選 (Optional)，不遞迴處理巢狀結構：
 * ZodObject 各欄位、ZodArray 元素直接包上 optional，其餘 schema 整體包上 optional
 */
export declare function zodToPartial<T extends z.ZodType>(schema: T): IZodToDeepPartial<T>;

export {
	zodToDeepPartial as default,
};

export {};
