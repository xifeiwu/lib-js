import assert from 'assert';
import {intWord, numberFormat} from '.';
export function testNumberFormat() {
  assert.equal(numberFormat(12345677.889), '12,345,677.89');
  assert.equal(numberFormat(12345677.88), '12,345,677.88');
  assert.equal(numberFormat(12345677), '12,345,677.00');
}

export function testIntword() {
  assert.equal(intWord(1234), '1.23K');
  assert.equal(intWord(123456789), '123.46M');
}
