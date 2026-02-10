import {isPlainObject} from './base';
import {deepEqual} from './deep';

export function assert(value: boolean) {
  if (!value) {
    throw new Error(`not true`);
  }
}
function assertDeepEqual(actual: unknown, expected: unknown, message?: string | Error) {
  const isEqual = deepEqual(actual, expected);
  if (!isEqual) {
    console.log(actual, expected);
    throw new Error(`they are not deep equal`);
  }
}
function notEqual(actual: unknown, expected: unknown, message?: string | Error) {
  const isEqual = deepEqual(actual, expected);
  if (isEqual) {
    console.log(actual, expected);
    throw new Error(`they are deep equal`);
  }
}
assert.equal = assertDeepEqual;
assert.notEqual = notEqual;
assert.deepEqual = assertDeepEqual;
