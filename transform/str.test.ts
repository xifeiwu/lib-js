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
