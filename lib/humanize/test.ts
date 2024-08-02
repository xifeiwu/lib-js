import assert from 'assert';
import {filesize, intWord, numberFormat} from '.';
export function testNumberFormat() {
  const cases: {
    data: number;
    expected: string;
    description?: string;
  }[] = [
    {
      data: 12345677.889,
      expected: '12,345,677.89',
    },
    {
      data: 12345677.88,
      expected: '12,345,677.88',
    },
    {
      data: 12345677,
      expected: '12,345,677',
    },
  ];
  for (const theCase of cases) {
    const {data, expected} = theCase;
    console.log(numberFormat(data));
    assert.equal(numberFormat(data), expected);
  }
}

export function testIntword() {
  const cases: {
    data: number;
    expected: string;
    description?: string;
  }[] = [
    {
      data: 1234,
      expected: '1.23K',
    },
    {
      data: 123456789,
      expected: '123.46M',
    },
  ];
  for (const theCase of cases) {
    const {data, expected} = theCase;
    console.log(intWord(data));
    assert.equal(intWord(data), expected);
  }
}

export function testFilesize() {
  const cases: {
    data: number;
    expected: string;
    description?: string;
  }[] = [
    {
      data: 1019,
      expected: '1,019B',
    },
    {
      data: 1024,
      expected: '1KB',
    },
    {
      data: 4.567,
      expected: '4.57B',
    },
  ];

  for (const theCase of cases) {
    const {data, expected} = theCase;
    console.log(filesize(data));
    assert.equal(filesize(data), expected);
  }
}
