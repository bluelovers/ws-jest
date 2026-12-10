/// <reference types="node" />
import { describe, test, type TestContext } from 'node:test';

import { collectRemappedArgs } from '../lib/rewrite-test-args';
import { parseCliArgs } from '../lib/yargs-setting';

/** 以 CLI 原始輸入取得已宣告轉發選項的還原結果 (Remapped Flags) */
function _remap(argv: readonly string[]): string[]
{
	return collectRemappedArgs(parseCliArgs(argv));
}

describe('collectRemappedArgs', () =>
{
	test('未指定任何轉發選項時回傳空序列', (t: TestContext) =>
	{
		t.assert.deepStrictEqual(_remap([]), []);
	});

	test('test-update-snapshots 還原為 node 原生 flag', (t: TestContext) =>
	{
		t.assert.deepStrictEqual(
			_remap(['--test-update-snapshots']),
			['--test-update-snapshots'],
		);
	});

	test('alias -u 與 updateSnapshot 皆還原為同一 flag', (t: TestContext) =>
	{
		const expected = ['--test-update-snapshots'];

		t.assert.deepStrictEqual(_remap(['-u']), expected);
		t.assert.deepStrictEqual(_remap(['--updateSnapshot']), expected);
	});

	test('coverage alias 還原為 --experimental-test-coverage', (t: TestContext) =>
	{
		t.assert.deepStrictEqual(
			_remap(['--coverage']),
			['--experimental-test-coverage'],
		);
	});

	test('多個 test-reporter 依輸入順序逐項輸出 flag=value', (t: TestContext) =>
	{
		t.assert.deepStrictEqual(
			_remap(['--test-reporter=spec', '--test-reporter=dot']),
			['--test-reporter=spec', '--test-reporter=dot'],
		);
	});

	test('空白分隔的 test-reporter 值亦被 yargs 收取', (t: TestContext) =>
	{
		t.assert.deepStrictEqual(
			_remap(['--test-reporter', 'spec']),
			['--test-reporter=spec'],
		);
	});

	test('filePattern 不輸出為轉發 flag', (t: TestContext) =>
	{
		t.assert.deepStrictEqual(_remap(['--filePattern=**/*.test.ts']), []);
	});
});
