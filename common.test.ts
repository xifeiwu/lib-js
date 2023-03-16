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
  const simpleTest = () => {
    const source1 = {a: 1, b: [2, 3], c: 4};
    const source2 = {a: 1, b: [2, 3], c: 4};
    const source3 = {a: 1, b: [2, 5], c: 4};
    assert.ok(deepEqual(source1, source2));
    assert.ok(!deepEqual(source2, source3, {debug: false}));
    assert.ok(deepEqual(source2, source3, {ignoreKeysList: [['b', 1]]}));
  };
  const testDeepEqualWithIgnore = () => {
    const payload = {
      queries: [
        {
          type: 'group-by',
          dataset: 'ExperienceInsights',
          metrics: ['AppTotalUserEvents'],
          interval: '2022-12-19T00:00:00+05:30/2022-12-19T23:59:59+05:30',
          groupBy: ['m3.dv.n', 'CITY'],
          // groupBy: ['m3.dv.n', 'CITY1'],
          orderBy: 'desc',
          sortBy: [
            {
              metric: 'AppTotalUserEvents',
              order: 'desc',
            },
          ],
          options: {
            withTotals: true,
          },
        },
      ],
    };
    const payload2 = {
      queries: [
        {
          type: 'group-by',
          dataset: 'ExperienceInsights',
          metrics: ['AppTotalUserEvents'],
          interval: '2022-12-19T00:00:00+05:30/2022-12-19T23:59:59+05:30',
          groupBy: ['GEO', 'CITY'],
          orderBy: 'desc',
          sortBy: [
            {
              metric: 'AppTotalUserEvents',
              order: 'desc',
            },
          ],
          options: {
            withTotals: true,
          },
        },
      ],
    };
    const ignoreKeysList = [
      ['queries', 0, 'interval'],
      ['queries', 0, 'groupBy', 0],
    ];
    assert.ok(
      deepEqual(payload, payload2, {
        ignoreKeysList,
        debug: true,
      })
    );
    // test if ignoreKeysList is effected
    assert.ok(
      deepEqual(payload, payload2, {
        ignoreKeysList,
        debug: true,
      })
    );
  };
  simpleTest();
  testDeepEqualWithIgnore();
}
