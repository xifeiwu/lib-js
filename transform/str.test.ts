/**
 * Run tests from the repo root with the global bin (see README: VSCode Debug with runTsExport):
 *
 *   runTsExport modules/lib/js/transform/str.test.ts testTruncatechars
 *   runTsExport modules/lib/js/transform/str.test.ts testTruncatewords
 *
 * Omit the function name to pick interactively; choose `_all` to run every exported test function.
 * In VSCode, open this file and start the «runTsExport» launch configuration.
 */
import {runFuncTestCases} from '../service';
import {truncatechars, truncatewords} from './str';

export async function testTruncatechars() {
  await runFuncTestCases(truncatechars, [
    {params: ['hello', 10], expected: 'hello'},
    {params: ['hello', 3], expected: 'hel…'},
    {params: ['', 5], expected: ''},
  ]);
}

export async function testTruncatewords() {
  await runFuncTestCases(truncatewords, [
    {params: ['one two three', 2], expected: 'one two…'},
    {params: ['one two', 5], expected: 'one two'},
    {params: ['single', 1], expected: 'single…'},
  ]);
}
