/// <reference types="node" />
import { describe, test, type TestContext } from 'node:test';

import { hasOptionInputWithoutValue, parseCliArgs } from '../lib/yargs-setting';

describe('hasOptionInputWithoutValue', () =>
{
	test('陣列型選項有輸入但沒有值時為 true', (t: TestContext) =>
	{
		t.assert.strictEqual(
			hasOptionInputWithoutValue(parseCliArgs(['--test-reporter']), 'test-reporter'),
			true,
		);
	});

	test('陣列型選項已提供值時為 false', (t: TestContext) =>
	{
		t.assert.strictEqual(
			hasOptionInputWithoutValue(parseCliArgs(['--test-reporter=spec']), 'test-reporter'),
			false,
		);
	});

	test('字串型選項有輸入但沒有值時為 true', (t: TestContext) =>
	{
		t.assert.strictEqual(
			hasOptionInputWithoutValue(parseCliArgs(['--encoding']), 'encoding'),
			true,
		);
	});

	test('字串型選項已提供值時為 false', (t: TestContext) =>
	{
		t.assert.strictEqual(
			hasOptionInputWithoutValue(parseCliArgs(['--encoding=utf8']), 'encoding'),
			false,
		);
	});

	test('boolean 選項有輸入時為 false', (t: TestContext) =>
	{
		t.assert.strictEqual(
			hasOptionInputWithoutValue(parseCliArgs(['--strip-ansi']), 'stripAnsi'),
			false,
		);
	});

	test('沒輸入的選項為 false', (t: TestContext) =>
	{
		t.assert.strictEqual(
			hasOptionInputWithoutValue(parseCliArgs([]), 'file'),
			false,
		);
	});

	test('未提供 parsed 時為 false', (t: TestContext) =>
	{
		t.assert.strictEqual(hasOptionInputWithoutValue(undefined, 'file'), false);
	});
});
