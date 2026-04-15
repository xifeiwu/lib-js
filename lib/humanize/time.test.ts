/**
 * Run tests from the repo root with the global bin (see README: VSCode Debug with runTsExport):
 *
 *   runTsExport modules/lib/js/lib/humanize/time.test.ts testPad
 *   runTsExport modules/lib/js/lib/humanize/time.test.ts testDateFormat
 *
 * Omit the function name to pick interactively; choose `_all` to run every exported test function.
 * In VSCode, open this file and start the «runTsExport» launch configuration.
 */
import {assert, runFuncTestCases} from '../../service';
import {
  date,
  linebreaks,
  naturalDay,
  nl2br,
  ordinal,
  pad,
  relativeTime,
  toDurationStr,
  truncatechars,
  truncatewords,
} from './time';

/** Local calendar instant for deterministic date() expectations */
const refDate = new Date(2020, 1, 29, 15, 6, 7, 123);

function secondsAgoAbout(n: number, slack = 2) {
  return (r: string) => {
    const m = r.match(/^(\d+) seconds ago$/);
    return m !== null && Math.abs(Number(m[1]) - n) <= slack;
  };
}

function inSecondsAbout(n: number, slack = 2) {
  return (r: string) => {
    const m = r.match(/^in (\d+) seconds$/);
    return m !== null && Math.abs(Number(m[1]) - n) <= slack;
  };
}

function minutesAgoAbout(n: number, slack = 1) {
  return (r: string) => {
    const m = r.match(/^(\d+) minutes ago$/);
    return m !== null && Math.abs(Number(m[1]) - n) <= slack;
  };
}

function inMinutesAbout(n: number, slack = 1) {
  return (r: string) => {
    const m = r.match(/^in (\d+) minutes$/);
    return m !== null && Math.abs(Number(m[1]) - n) <= slack;
  };
}

function hoursAgoAbout(n: number, slack = 1) {
  return (r: string) => {
    const m = r.match(/^(\d+) hours ago$/);
    return m !== null && Math.abs(Number(m[1]) - n) <= slack;
  };
}

function inHoursAbout(n: number, slack = 1) {
  return (r: string) => {
    const m = r.match(/^in (\d+) hours$/);
    return m !== null && Math.abs(Number(m[1]) - n) <= slack;
  };
}

export async function testPad() {
  await runFuncTestCases(pad, [
    {params: ['5', {count: 3, padChar: '0'}], expected: '005'},
    {params: ['5', {count: 3, padChar: '0', type: 'right'}], expected: '500'},
    {params: [7, {count: 3, padChar: '0'}], expected: '007'},
    {params: ['hello', {count: 2, padChar: ' '}], expected: 'hello'},
    {params: ['ab', {count: 4, padChar: 'xx'}], expected: 'xxab'},
  ]);
}

export async function testDateFormat() {
  await runFuncTestCases(date, [
    {params: ['Y-m-d', refDate], expected: '2020-02-29'},
    {params: ['H:i:s', refDate], expected: '15:06:07'},
    {params: ['y-n-j', refDate], expected: '20-2-29'},
    {params: ['l w D', refDate], expected: 'Saturday 6 Sat'},
    {params: ['F M m', refDate], expected: 'February Feb 02'},
    {params: ['L t z', refDate], expected: '1 29 59'},
    {params: ['a A g G h H', refDate], expected: 'pm PM 3 15 03 15'},
    {params: ['i s u', refDate], expected: '06 07 123000'},
    {params: ['Y-m-d', new Date(2020, 0, 1)], expected: '2020-01-01'},
    {
      params: ['O P Z', refDate],
      expected: (result: string) => {
        const parts = result.split(' ');
        if (parts.length !== 3) {
          return false;
        }
        const [o, p, z] = parts;
        return /^[+-]\d{4}$/.test(o) && /^[+-]\d{2}:\d{2}$/.test(p) && /^-?\d+$/.test(z);
      },
    },
    {
      params: ['c', refDate],
      expected: (result: string) =>
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/.test(result),
    },
    {
      params: ['r', refDate],
      expected: (result: string) =>
        /^[A-Za-z]{3}, \d{2} [A-Za-z]{3} \d{4} \d{2}:\d{2}:\d{2} [+-]\d{4}$/.test(result),
    },
    {
      params: ['U', refDate],
      expected: (result: number | string) => Number(result) === refDate.getTime() / 1000,
    },
    {params: ['W', new Date(2020, 0, 1)], expected: '01'},
    {params: ['o', new Date(2010, 0, 4)], expected: '2010'},
    {params: ['N', refDate], expected: '6'},
  ]);
}

export async function testNaturalDay() {
  const d = new Date();
  const today = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 1000;
  const oneDay = 86400;
  await runFuncTestCases(naturalDay, [
    {params: [today + 100, 'Y-m-d'], expected: 'today'},
    {params: [today - 100, 'Y-m-d'], expected: 'yesterday'},
    {params: [today + oneDay + 100, 'Y-m-d'], expected: 'tomorrow'},
    {
      params: [today + 5 * oneDay, 'Y-m-d'],
      expected: date('Y-m-d', today + 5 * oneDay),
    },
  ]);
}

export async function testRelativeTime() {
  const now = Date.now() / 1000;
  const day = 86400;
  await runFuncTestCases(relativeTime, [
    {
      params: [now],
      expected: (r: string) => r === 'just now' || r === 'now' || /^[01] seconds ago$/.test(r),
    },
    {params: [now - 15], expected: secondsAgoAbout(15)},
    {params: [now + 20], expected: inSecondsAbout(20)},
    {params: [now - 90], expected: 'about a minute ago'},
    {params: [now + 90], expected: 'in about a minute'},
    {params: [now - 300], expected: minutesAgoAbout(5)},
    {params: [now + 300], expected: inMinutesAbout(5)},
    {params: [now - 4000], expected: 'about an hour ago'},
    {params: [now + 4000], expected: 'in about an hour'},
    {params: [now - 5 * 3600], expected: hoursAgoAbout(5)},
    {params: [now + 5 * 3600], expected: inHoursAbout(5)},
    {params: [now - 25 * 3600], expected: '1 day ago'},
    {params: [now + 25 * 3600], expected: 'in 1 day'},
    {params: [now - 3 * day], expected: '3 days ago'},
    {params: [now + 3 * day], expected: 'in 3 days'},
    {params: [now - 45 * day], expected: 'about a month ago'},
    {params: [now + 45 * day], expected: 'in about a month'},
    {
      params: [now - 95 * day],
      expected: (r: string) => /\d+ months ago/.test(r),
    },
    {
      params: [now + 95 * day],
      expected: (r: string) => /^in \d+ months$/.test(r),
    },
    {
      params: [now - 800 * day],
      expected: (r: string) => /\d+ years ago/.test(r),
    },
    {
      params: [now + 800 * day],
      expected: (r: string) => /^in \d+ years$/.test(r),
    },
  ]);
}

export async function testOrdinal() {
  await runFuncTestCases(ordinal, [
    {params: [1], expected: '1st'},
    {params: [2], expected: '2nd'},
    {params: [3], expected: '3rd'},
    {params: [4], expected: '4th'},
    {params: [11], expected: '11th'},
    {params: [12], expected: '12th'},
    {params: [21], expected: '21st'},
    {params: [22], expected: '22nd'},
    {params: [111], expected: '111th'},
    {params: [-7], expected: '-7th'},
    {params: ['8'], expected: '8th'},
    {params: [NaN], expected: '0th'},
  ]);
}

export async function testLinebreaks() {
  await runFuncTestCases(linebreaks, [
    {
      params: ['Joel\nis a\n\nslug'],
      expected: '<p>Joel<br />is a</p><p>slug</p>',
    },
    {
      params: ['\nhello\n'],
      expected: '<p>hello</p>',
    },
    {
      params: ['a\r\nb'],
      expected: '<p>a<br />b</p>',
    },
  ]);
}

export async function testNl2br() {
  await runFuncTestCases(nl2br, [
    {params: ['a\nb'], expected: 'a<br />b'},
    {params: ['x\r\ny'], expected: 'x<br />y'},
    {params: ['plain'], expected: 'plain'},
  ]);
}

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

export async function testToDurationStr() {
  await runFuncTestCases(toDurationStr, [
    {params: [0], expected: '0ms'},
    {params: [500], expected: '500ms'},
    {params: [1500], expected: '1s500ms'},
    {params: [61001], expected: '1m1s1ms'},
    {params: [3661000], expected: '1h1m1s0ms'},
  ]);
}
