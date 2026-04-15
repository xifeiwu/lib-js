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

/**
 * Expects `fn` to throw. Optionally checks the error with a RegExp on `.message`,
 * a substring of `.message`, or a predicate on the caught value.
 */
function assertThrows(
  fn: () => unknown,
  matcher?: RegExp | string | ((err: unknown) => boolean),
): void {
  try {
    fn();
  } catch (e) {
    if (matcher === undefined) {
      return;
    }
    const msg = e instanceof Error ? e.message : String(e);
    if (typeof matcher === 'function') {
      assert(matcher(e));
      return;
    }
    if (matcher instanceof RegExp) {
      assert(matcher.test(msg));
      return;
    }
    assert(msg.includes(matcher));
    return;
  }
  throw new Error('Expected function to throw');
}

assert.equal = assertDeepEqual;
assert.notEqual = notEqual;
assert.deepEqual = assertDeepEqual;
assert.throws = assertThrows;
