/**
 * Run tests from the repo root with the global bin (see README: VSCode Debug with runTsExport):
 *
 *   runTsExport modules/lib/js/transform/date.test.ts testGetDateWithFormat
 *   runTsExport modules/lib/js/transform/date.test.ts testMsToDuration
 *   runTsExport modules/lib/js/transform/date.test.ts testDurationToMs
 *
 * Omit the function name to pick interactively; choose `_all` to run every exported test function.
 * In VSCode, open this file and start the «runTsExport» launch configuration.
 */
import {assert, runFuncTestCases} from '../service';
import {durationToMs, getDateWithFormat, msToDuration, toDurationStr} from './date';

export async function testGetDateWithFormat() {
  await runFuncTestCases(
    getDateWithFormat,
    [
      {
        params: ['yyyy-MM-ddThh:mm:ss'],
        expected: '2025-10-22T11:14:45',
      },
      {
        params: ['yyyy-MM-ddThh:mm:ssz'],
        expected: '2025-10-22T11:14:45+08:00',
      },
    ],
    {dryRun: true}
  );
}

export async function testMsToDuration() {
  await runFuncTestCases(msToDuration, [
    {params: [0], expected: '0ms'},
    {params: [500], expected: '500ms'},
    {params: [1500], expected: '1s500ms'},
    {params: [61001], expected: '1m1s1ms'},
    {params: [3661000], expected: '1h1m1s0ms'},
    {params: [86400000], expected: '1d0h0m0s0ms'},
    {params: [172800000], expected: '2d0h0m0s0ms'},
    {params: [90061000], expected: '1d1h1m1s0ms'},
  ]);
  assert.equal(toDurationStr(1500), msToDuration(1500));
}

export async function testDurationToMs() {
  await runFuncTestCases(durationToMs, [
    {params: ['0ms'], expected: 0},
    {params: ['500ms'], expected: 500},
    {params: ['+500ms'], expected: 500},
    {params: ['-500ms'], expected: -500},
    {params: ['-1h'], expected: -3600000},
    {params: ['+1h'], expected: 3600000},
    {params: ['-1h30m'], expected: -5400000},
    {params: ['1s500ms'], expected: 1500},
    {params: ['1m1s1ms'], expected: 61001},
    {params: ['1h1m1s0ms'], expected: 3661000},
    {params: ['1d0h0m0s0ms'], expected: 86400000},
    {params: ['2d0h0m0s0ms'], expected: 172800000},
    {params: ['1d1h1m1s0ms'], expected: 90061000},
  ]);
  for (const ms of [
    0, 1, 499, 500, 999, 1500, 61001, 3661000, 86399999, 86400000, 90061000, 172800000, 604800000,
  ]) {
    assert.equal(durationToMs(msToDuration(ms)), ms);
  }
  assert.throws(() => durationToMs(''));
  assert.throws(() => durationToMs('1'));
  assert.throws(() => durationToMs('1x'));
  assert.throws(() => durationToMs('ms'));
  assert.throws(() => durationToMs('+'));
  assert.throws(() => durationToMs('-'));
}
