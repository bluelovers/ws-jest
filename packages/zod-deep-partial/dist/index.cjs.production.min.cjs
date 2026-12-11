"use strict";

Object.defineProperty(exports, "__esModule", {
  value: !0
});

var o = require("zod");

function zodToDeepPartial(e) {
  if (e instanceof o.z.ZodObject) {
    const t = {};
    for (const [o, a] of Object.entries(e.shape)) t[o] = zodToDeepPartial(a).optional();
    return o.z.object(t);
  }
  return e instanceof o.z.ZodArray ? o.z.array(zodToDeepPartial(e.element)) : e instanceof o.z.ZodOptional ? zodToDeepPartial(e.unwrap()).optional() : e instanceof o.z.ZodNullable ? zodToDeepPartial(e.unwrap()).nullable() : e;
}

exports.default = zodToDeepPartial, exports.zodToDeepPartial = zodToDeepPartial, 
exports.zodToPartial = function zodToPartial(e) {
  if (e instanceof o.z.ZodObject) {
    const t = {};
    for (const [o, a] of Object.entries(e.shape)) t[o] = a.optional();
    return o.z.object(t);
  }
  return e instanceof o.z.ZodArray ? o.z.array(e.element.optional()) : e.optional();
};
//# sourceMappingURL=index.cjs.production.min.cjs.map
