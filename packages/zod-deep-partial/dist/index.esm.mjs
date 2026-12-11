import { z as o } from "zod";

function zodToDeepPartial(e) {
  if (e instanceof o.ZodObject) {
    const a = {};
    for (const [o, t] of Object.entries(e.shape)) a[o] = zodToDeepPartial(t).optional();
    return o.object(a);
  }
  return e instanceof o.ZodArray ? o.array(zodToDeepPartial(e.element)) : e instanceof o.ZodOptional ? zodToDeepPartial(e.unwrap()).optional() : e instanceof o.ZodNullable ? zodToDeepPartial(e.unwrap()).nullable() : e;
}

function zodToPartial(e) {
  if (e instanceof o.ZodObject) {
    const a = {};
    for (const [o, t] of Object.entries(e.shape)) a[o] = t.optional();
    return o.object(a);
  }
  return e instanceof o.ZodArray ? o.array(e.element.optional()) : e.optional();
}

export { zodToDeepPartial as default, zodToDeepPartial, zodToPartial };
//# sourceMappingURL=index.esm.mjs.map
