# zod-deep-partial

Convert a Zod schema into a partial schema, recursively (deep) or first-level only.

## Installation

```bash
# Using yarn
yarn add zod-deep-partial2

# Using yarn-tool
yarn-tool add zod-deep-partial2
# yt is an alias for yarn-tool
yt add zod-deep-partial2

# Using pnpm
pnpm add zod-deep-partial2

# Using npm
npm install zod-deep-partial2
```

## Usage

```ts
import { zodToDeepPartial, zodToPartial } from "zod-deep-partial2";
import { z } from "zod";

const schema = z.object({
	name: z.string(),
	address: z.object({
		city: z.string(),
		zip: z.string(),
	}),
});
```

### zodToDeepPartial

Recursively converts every level into optional fields:

```ts
zodToDeepPartial(schema);
// { name?: ..., address?: { city?: ..., zip?: ... } }
```

- Fields of nested objects and array elements are transformed at every level.
- `ZodOptional` / `ZodNullable` wrappers are unwrapped, transformed, then re-wrapped.
- Other schemas (primitives, etc.) are returned unchanged.
- Rebuilding the object resets unknown-field handling to the default `strip` strategy.

### zodToPartial

Converts only the first level into optional fields, without recursion:

```ts
zodToPartial(schema);
// { name?: ..., address?: { city: string, zip: string } }
```

- Object fields and array elements of the root schema get `.optional()`.
- Nested structures are left untouched.
- Any other schema is wrapped as a whole with `.optional()`.


