import {ok, deepStrictEqual} from 'assert';
import * as assert from 'assert';
import {
  FilterKeyType,
  deepClone,
  deepEqual,
  deepMerge,
  customDeepMerge,
  isPlainObject,
  overrideObj,
} from './utils';

export function testIsPlainObject() {
  console.log(isPlainObject({}));
  class A {}
  console.log(isPlainObject(new A()));
  console.log(isPlainObject([1, 2, 3]));
  console.log(isPlainObject(new Date()));
}

async function runCase(options: {desc?: string; func: () => void}) {
  const {desc, func} = options;
  console.log(`run test case: ${desc}`);
  await func();
}
export function testDeepMerge() {
  runCase({
    desc: `get cusotmized deepMerge with config mergeArraySolution = 'concat'`,
    func() {
      const deepMerge = customDeepMerge({
        mergeArraySolution: 'concat',
      });
      const testData: Array<{params: any[]; expected}> = [
        {
          params: [
            {
              path: '/user/:id/:props',
              query: {
                suffix: [2],
              },
            },
            {
              path: '/user/:id',
              query: {
                suffix: [1, true],
              },
            },
          ],
          expected: {
            path: '/user/:id',
            query: {
              suffix: [2, 1, true],
            },
          },
        },
      ];
      for (const it of testData) {
        const result = deepMerge(...it.params);
        assert.deepEqual(it.expected, result);
      }
    },
  });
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

export function testDeepClone() {
  const targetServerInfo = {
    address: 'www.baidu.com',
    port: 334,
  };
  const replyServerInfo = deepClone(targetServerInfo);
  assert.deepEqual(replyServerInfo, targetServerInfo);
}

export function testDeepEequal() {
  const simpleTest = () => {
    const source1 = {a: 1, b: [2, 3], c: 4};
    const source2 = {a: 1, b: [2, 3], c: 4};
    const source3 = {a: 1, b: [2, 5], c: 4};
    assert.ok(deepEqual(source1, source2));
    assert.ok(!deepEqual(source2, source3, {debug: false}));
    assert.ok(deepEqual(source2, source3, {excludeObjectKeys: {b: {1: null}}}));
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
    const excludeKeysOfObject: FilterKeyType = {
      queries: [{interval: null, groupBy: [0]}],
    };
    // [
    //   ['queries', 0, 'interval'],
    //   ['queries', 0, 'groupBy', 0],
    // ];
    // const
    assert.ok(
      deepEqual(payload, payload2, {
        excludeObjectKeys: excludeKeysOfObject,
        debug: true,
      })
    );
    // test whether ignoreKeysList is effected during the previous compare
    assert.ok(
      deepEqual(payload, payload2, {
        excludeObjectKeys: excludeKeysOfObject,
        debug: true,
      })
    );
    assert.ok(
      deepEqual(payload, payload2, {
        includeObjectKeys: {
          queries: {
            0: {
              type: null,
            },
          },
        },
        debug: true,
      })
    );
  };

  function testUseKeyOfObject() {
    const payload1 = {
      queries: [
        {
          type: 'multi-group-by',
          dataset: 'ExperienceInsights',
          metrics: ['EndedPlays', 'UniqueDevices'],
          interval: '2023-11-06T00:00:00+02:00/2023-11-12T23:59:59+02:00',
          granularity: 'ALL',
          filter: [],
          limit: 200,
          groupBy: ['m3.dv.n'],
          orderBy: 'desc',
          sortBy: [{metric: 'EndedPlays', order: 'desc'}],
          options: {withTotals: true},
          isLiveMode: false,
          metricFilter: [{type: 'bound', dimension: 'LifeVPFPlayingTimeMs', upper: 3000000, lower: 600000}],
        },
      ],
    };
    const payload2 = {
      queries: [
        {
          type: 'multi-group-by',
          dataset: 'ExperienceInsights',
          metrics: ['EndedPlays', 'UniqueDevices'],
          interval: '2023-11-06T00:00:00+02:00/2023-11-12T23:59:59+02:00',
          granularity: 'ALL',
          filter: [],
          limit: 200,
          groupBy: ['m3.dv.n'],
          orderBy: 'desc',
          sortBy: [{metric: 'EndedPlays', order: 'desc'}],
          options: {withTotals: true},
          isLiveMode: false,
          /** different here */
          metricFilter: [{type: 'bound', dimension: 'LifeVPFPlayingTimeMs', upper: 300000, lower: 60000}],
        },
      ],
    };
    assert.ok(
      deepEqual(payload1, payload2, {
        includeObjectKeys: {
          queries: [
            {
              type: null,
            },
          ],
        },
        debug: true,
      })
    );
  }
  simpleTest();
  testDeepEqualWithIgnore();
  testUseKeyOfObject();
}

export function testKeyStack() {
  const s1 = {
    url: '/v1.0/metrics/user-defined',
    method: 'post',
    query: {mode: 'app'},
  };
  const s2 = {
    method: 'post',
    url: '/v1.0/metrics/user-defined',
    query: {mode: 'app', forceUpdate: 'true'},
  };
  deepEqual(s1, s2, {debug: true});
}

export function testIgnore() {
  deepEqual(
    {
      queries: [
        {
          type: 'timeseries',
          dataset: 'AppExperience',
          metrics: [
            'AppAvgPageLoadTime',
            'AppAvgScreenLoadTime',
            'AppPageLoads',
            'AppSessions',
            'AppTotalUserEvents',
            'AppUniqueDevices',
            'AverageMinutesPerPage',
            'AverageRequestCount',
            'AverageRequestDuration',
          ],
          interval: '2023-11-22T02:19:00+02:00/2023-11-22T08:19:21+02:00',
          granularity: 'PT1M',
          filter: [],
          options: {withTotals: true},
          isLiveMode: false,
          _rKey: 0,
        },
      ],
    },
    {
      queries: [
        {
          type: 'group-by',
          dataset: 'AppExperience',
          metrics: ['AverageRequestCount', 'AppSessions', 'AppUniqueDevices'],
          interval: '2023-11-22T02:43:00+02:00/2023-11-22T08:43:47+02:00',
          granularity: 'ALL',
          filter: [],
          limit: 200,
          groupBy: ['network_request_response_code'],
          orderBy: 'desc',
          sortBy: [
            {
              metric: 'AverageRequestCount',
              order: 'desc',
            },
          ],
          options: {
            withTotals: true,
          },
          isLiveMode: false,
        },
      ],
    },
    {
      debug: true,
      excludeObjectKeys: {
        queries: [{interval: null}],
      },
    }
  );
}
