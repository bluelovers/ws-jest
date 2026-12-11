'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var zod = require('zod');

function zodToDeepPartial(schema) {
  if (schema instanceof zod.z.ZodObject) {
    const newShape = {};
    for (const [key, value] of Object.entries(schema.shape)) {
      newShape[key] = zodToDeepPartial(value).optional();
    }
    return zod.z.object(newShape);
  }
  if (schema instanceof zod.z.ZodArray) {
    return zod.z.array(zodToDeepPartial(schema.element));
  }
  if (schema instanceof zod.z.ZodOptional) {
    return zodToDeepPartial(schema.unwrap()).optional();
  }
  if (schema instanceof zod.z.ZodNullable) {
    return zodToDeepPartial(schema.unwrap()).nullable();
  }
  return schema;
}
function zodToPartial(schema) {
  if (schema instanceof zod.z.ZodObject) {
    const newShape = {};
    for (const [key, value] of Object.entries(schema.shape)) {
      newShape[key] = value.optional();
    }
    return zod.z.object(newShape);
  }
  if (schema instanceof zod.z.ZodArray) {
    return zod.z.array(schema.element.optional());
  }
  return schema.optional();
}

exports.default = zodToDeepPartial;
exports.zodToDeepPartial = zodToDeepPartial;
exports.zodToPartial = zodToPartial;
//# sourceMappingURL=index.cjs.development.cjs.map
