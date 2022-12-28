import {ok, deepStrictEqual} from 'assert';
import * as assert from 'assert';
import {deepEqual, isPlainObject, overrideObj} from './common';

export function testIsPlainObject() {
  console.log(isPlainObject({}));
  class A {}
  console.log(isPlainObject(new A()));
  console.log(isPlainObject([1, 2, 3]));
  console.log(isPlainObject(new Date()));
}

export function testOverrideObj() {
  function getObj() {
    return {
      pipeline: {
        list: {
          pageSize: 1,
        },
      },
    };
  }
  // 对象有冗余数据
  deepStrictEqual(
    overrideObj(getObj(), {
      pipeline: {
        list: {
          pageSize: 2,
          pageNum: 5,
        },
        status: {
          show: false,
        },
      },
    }),
    {
      pipeline: {
        list: {
          pageSize: 2,
        },
      },
    }
  );
  // from对象没有对应字段
  deepStrictEqual(
    overrideObj(getObj(), {
      pipeline: {
        status: {
          show: false,
        },
      },
    }),
    {
      pipeline: {
        list: {
          pageSize: 1,
        },
      },
    }
  );
  // 对象为空
  deepStrictEqual(overrideObj(getObj(), {}), {
    pipeline: {
      list: {
        pageSize: 1,
      },
    },
  });
  // 对象为空
  deepStrictEqual(overrideObj(getObj(), undefined as unknown as {[key: string]: any}), {
    pipeline: {
      list: {
        pageSize: 1,
      },
    },
  });
}

export function testDeepEequal() {
  const  source1 = {a: 1, b: [2,3],c: 4};
  const  source2 = {a: 1, b: [2,3],c: 4};
  const  source3 = {a: 1, b: [2,5],c: 4};
  assert(deepEqual(source1, source2));
  assert(!deepEqual(source2, source3));
  assert(deepEqual(source2, source3, ['b', 1]));
}