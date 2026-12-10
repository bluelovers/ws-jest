# node-run-test

Forward test file patterns and flags to the Node.js test runner (`node --test`) or `tsx --test`.

## Why it exists

Node's native test runner requires a specific argument order — options must come before the test file patterns — yet its documentation never mentions this. Meanwhile, `package.json` scripts can only append new arguments at the end of an existing command:

```json
"test:node": "node --run test:node:bin -- **/*.node-spec.ts **/*.node-test.ts **/*.spec.ts **/*.test.ts",
"test:node:bin": "tsx --test --test-update-snapshots --"
```

Arguments added at invocation time therefore land after the file patterns (behind `--`), an order the runner does not accept, and the test run fails.

`node-run-test` accepts arguments in any order, then rewrites them into the order Node accepts — options first, file patterns last — which makes appending extra arguments to such commands possible:

```bash
# patterns and options may appear in any order;
# they are rewritten to options-before-patterns before spawning the runner
ynpx node-run-test "**/*.test.ts" --coverage
```

## Installation

```bash
# Using yarn
yarn add node-run-test

# Using yarn-tool
yarn-tool add node-run-test
# yt is an alias for yarn-tool
yt add node-run-test

# Using pnpm
pnpm add node-run-test

# Using npm
npm install node-run-test
```

## Usage

The `node-run-test` CLI forwards test file patterns and flags to `node --test` (or `tsx --test`).

### Run directly with ynpx

```bash
# Run test files matched by glob patterns
ynpx node-run-test "**/*.test.ts"

# Choose the execution mode explicitly (node or tsx)
ynpx node-run-test --mode node "**/*.spec.ts"
ynpx node-run-test --mode tsx "**/*.test.ts"

# Forward flags to the test runner
ynpx node-run-test --coverage "**/*.test.ts"
ynpx node-run-test -u "**/*.test.ts"
ynpx node-run-test --test-reporter tap "**/*.test.ts"

# Run in a different working directory
ynpx node-run-test --cwd ./packages/example "**/*.test.ts"
```

### Run directly with pnpm dlx

```bash
# Run test files matched by glob patterns
pnpm dlx node-run-test "**/*.test.ts"

# Choose the execution mode explicitly (node or tsx)
pnpm dlx node-run-test --mode node "**/*.spec.ts"
pnpm dlx node-run-test --mode tsx "**/*.test.ts"

# Forward flags to the test runner
pnpm dlx node-run-test --coverage "**/*.test.ts"
pnpm dlx node-run-test -u "**/*.test.ts"
pnpm dlx node-run-test --test-reporter tap "**/*.test.ts"

# Run in a different working directory
pnpm dlx node-run-test --cwd ./packages/example "**/*.test.ts"
```

## Options

| Option | Description |
| --- | --- |
| `--cwd <dir>` | Working directory for running tests |
| `--mode <node\|tsx>` | Execution mode: `node` or `tsx` (prompted when omitted in an interactive terminal, `tsx` otherwise) |
| `--verbose` | Print the actual command line being executed |
| `--interactive` | Prompt for a test reporter when `--test-reporter` is not set |
| `-u`, `--test-update-snapshots` | Update test snapshots |
| `--coverage`, `--experimental-test-coverage` | Output test coverage report |
| `--test-reporter <name>` | Test reporter; can be specified multiple times |
| `--filePattern <glob>` | Glob pattern for selecting test files; can be specified multiple times |

Test file patterns can also be passed as positional arguments:

```bash
ynpx node-run-test "**/*.node-test.ts" "**/*.node-spec.ts"
```

