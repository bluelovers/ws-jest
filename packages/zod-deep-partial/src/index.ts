
import { z } from "zod";

/** 深層 Partial 轉換結果型別：ZodArray 轉為元素可選 (Optional)，其餘包裹為可選 */
export type IZodToDeepPartial<T extends z.ZodType> = T extends z.ZodArray<infer U> ? z.ZodArray<z.ZodOptional<U>> : z.ZodOptional<T>;

/**
 * 執行期遞迴 (Recursion) 將 ZodObject 各層欄位轉換為深層可選 (Optional) Schema，
 * ZodArray 元素同步遞迴轉換，ZodOptional／ZodNullable 解包處理後掛回原包裹
 */
export function zodToDeepPartial<T extends z.ZodType>(schema: T): IZodToDeepPartial<T>
{
	if (schema instanceof z.ZodObject)
	{
		const newShape: Record<string, z.ZodType> = {};
		for (const [key, value] of Object.entries(schema.shape))
		{
			newShape[key] = zodToDeepPartial(value as z.ZodType).optional();
		}
		/**
		 * 以 z.object 重建後，未知欄位一律依預設 strip 策略剝除，
		 * 不會沿用原 schema 的 strict／passthrough 設定
		 */
		return z.object(newShape) as any;
	}

	if (schema instanceof z.ZodArray)
	{
		return z.array(zodToDeepPartial(schema.element as z.ZodType)) as any;
	}

	if (schema instanceof z.ZodOptional)
	{
		/** 解包後遞迴轉換，再掛回 ZodOptional 以維持原本的可選語意 */
		return zodToDeepPartial(schema.unwrap() as z.ZodType).optional() as any;
	}

	if (schema instanceof z.ZodNullable)
	{
		/** 解包後遞迴轉換，再掛回 ZodNullable 以維持原本的可空語意 */
		return zodToDeepPartial(schema.unwrap() as z.ZodType).nullable() as any;
	}

	/** 原始值型別等其他 schema 無需轉換，原樣回傳 */
	return schema as any;
}

/**
 * 僅將第一層轉換為可選 (Optional)，不遞迴處理巢狀結構：
 * ZodObject 各欄位、ZodArray 元素直接包上 optional，其餘 schema 整體包上 optional
 */
export function zodToPartial<T extends z.ZodType>(schema: T): IZodToDeepPartial<T>
{
	if (schema instanceof z.ZodObject)
	{
		const newShape: Record<string, z.ZodType> = {};
		/** 各欄位僅包上 optional，巢狀子 schema 保持原樣 */
		for (const [key, value] of Object.entries(schema.shape))
		{
			newShape[key] = (value as z.ZodType).optional();
		}
		return z.object(newShape) as any;
	}

	if (schema instanceof z.ZodArray)
	{
		/** 僅將元素包上 optional，不深入元素內部 */
		return z.array((schema.element as z.ZodType).optional()) as any;
	}

	/** 其他 schema 無第一層結構可拆，整體包上 optional */
	return schema.optional() as any;
}

export default zodToDeepPartial;
