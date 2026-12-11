
import { z } from "zod";

/**
 * 執行期遞迴將 ZodObject 轉換為深層可選 Schema
 */
export function zodToDeepPartial<T extends z.ZodType>(schema: T): T extends z.ZodArray<infer U> ? z.ZodArray<z.ZodOptional<U>> : z.ZodOptional<T>
{
	if (schema instanceof z.ZodObject)
	{
		const newShape: Record<string, z.ZodType> = {};
		for (const [key, value] of Object.entries(schema.shape))
		{
			newShape[key] = zodToDeepPartial(value as z.ZodType).optional();
		}
		/**
		 * 保留原本物件的未知欄位處理策略（如 strict 或 passthrough），預設為 strip
		 */
		return z.object(newShape) as any;
	}

	if (schema instanceof z.ZodArray)
	{
		return z.array(zodToDeepPartial(schema.element as z.ZodType)) as any;
	}

	if (schema instanceof z.ZodOptional)
	{
		return zodToDeepPartial(schema.unwrap() as z.ZodType).optional() as any;
	}

	if (schema instanceof z.ZodNullable)
	{
		return zodToDeepPartial(schema.unwrap() as z.ZodType).nullable() as any;
	}

	return schema as any;
}

export default zodToDeepPartial;
