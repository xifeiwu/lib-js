import {isPlainObject} from './base';
import {deepEqual} from './deep';

export function assert(value: boolean) {
  if (!value) {
    throw new Error(`not true`);
  }
}
function assertDeepEqual(actual: unknown, expected: unknown, message?: string | Error) {
  const isEqual = deepEqual(actual, expected);
  if (isEqual) {
    return;
  }
  console.log(`Assertion Fail: `);
  const p1IsObject = isPlainObject(actual);
  const p2IsObject = isPlainObject(expected);
  if (p1IsObject && p2IsObject) {
    deepEqual(actual, expected, {debug: true});
  } else {
    console.log(`${actual} is not equal to ${expected}`);
  }
  const err = new Error();
  throw err;
}
assert.equal = assertDeepEqual;
assert.deepEqual = assertDeepEqual;
