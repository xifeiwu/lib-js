import assert from 'assert';
import {intword, numberFormat} from '.';
export function testNumberFormat() {
  assert.equal(numberFormat(12345677.889), '12,345,677.89');
  assert.equal(numberFormat(12345677.88), '12,345,677.88');
  assert.equal(numberFormat(12345677), '12,345,677.00');
}

export function testIntword() {
  assert.equal(intword(1234), '1.23K');
  assert.equal(intword(123456789), '123.46M');
}
