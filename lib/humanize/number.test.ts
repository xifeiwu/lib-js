// import assert from 'assert';
import {assert, runFuncTestCases} from '../../service';
import {byteToWord, intToWord, formatNumber, wordToByte} from './number';

export function testNumberFormat() {
  runFuncTestCases(formatNumber, [
    {
      params: [12345677.889],
      expected: '12,345,677.89',
    },
    {
      params: [12345677.88],
      expected: '12,345,677.88',
    },
    {
      params: [12345677],
      expected: '12,345,677',
    },
  ]);
}

export function testIntToWord() {
  runFuncTestCases(formatNumber, [
    {
      params: [1234],
      expected: '1.23K',
    },
    {
      params: [123456789],
      expected: '123.46M',
    },
  ]);
}

export function testByteToWord() {
  runFuncTestCases(byteToWord, [
    {
      params: [1019],
      expected: '1019',
    },
    {
      params: [1024],
      expected: '1K',
    },
    {
      params: [4.567],
      expected: '4.57',
    },
  ]);
}

export function testWordToByte() {
  runFuncTestCases(wordToByte, [
    {
      params: ['1M'],
      expected: 1024 * 1024,
    },
    {
      params: ['1.5g'],
      expected: 1.5 * 1024 * 1024 * 1024,
    },
  ]);
  let invalidUnitThrew = false;
  try {
    wordToByte('1X');
  } catch (e) {
    invalidUnitThrew = true;
    assert(/Invalid size unit/.test(String((e as Error).message)));
  }
  assert(invalidUnitThrew);
}
