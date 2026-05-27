import assert from 'assert';
import {runFuncTestCases} from '../service';
import {UrlProps} from '../types';
import {
  applyPathnameParams,
  concatPath,
  getUrlPropsFromConfig,
  urlPropsToHref,
  urlPropsToUrlInst,
  urlInstanceToProps,
  toUrlInstance,
  encodeQueryString,
  decodeQueryString,
  removeLastSlash,
  formatPathname,
} from './transform';

export function testURL() {
  try {
    const url = new URL('/abc');
    assert.fail('will not arrive here');
  } catch (err) {
    console.log('will thrown Error if url string not contains origin part');
  }
  {
    /** Only use the origin part of seconday param */
    const {href, origin, pathname} = new URL('/abc', 'http://127.0.1/d/f');
    assert.deepEqual(
      {href, origin, pathname},
      {
        href: 'http://127.0.0.1/abc',
        origin: 'http://127.0.0.1',
        pathname: '/abc',
      }
    );
  }
  {
    /** Only use protocol part of secondary param, when starts with // */
    const {href, origin, pathname} = new URL('//abc', 'http://127.0.1/d/f');
    assert.deepEqual({href, origin, pathname}, {href: 'http://abc/', origin: 'http://abc', pathname: '/'});
  }
  {
    /** If first param contains all part, secondary param will not work */
    const {href, origin, pathname} = new URL('http://127.0.1/abc', 'ftp://124.3.2/d/f');
    assert.deepEqual(
      {href, origin, pathname},
      {
        href: 'http://127.0.0.1/abc',
        origin: 'http://127.0.0.1',
        pathname: '/abc',
      }
    );
  }
}

export function testURLProps() {
  const str =
    'https://user:pass@example.com:8000/query/user?name=Jonathan%20Smith&age=18&name=Akara#section-2';
  const url = new URL(str);
  const {
    href,
    protocol,
    username,
    password,
    origin,
    hostname,
    host,
    port,
    pathname,
    search,
    searchParams,
    hash,
  } = url;
  const query = [...searchParams.entries()].reduce<UrlProps['query']>((sum, [key, value]) => {
    if (Object.prototype.hasOwnProperty.call(sum, key)) {
      const previousValue = sum[key];
      sum[key] = Array.isArray(previousValue) ? [...previousValue, value] : [previousValue, value];
      return sum;
    } else {
      return {
        ...sum,
        [key]: value,
      };
    }
  }, {});
  assert.deepEqual(
    {href, protocol, username, password, origin, hostname, host, port, pathname, search, query, hash},
    {
      hash: '#section-2',
      host: 'example.com:8000',
      hostname: 'example.com',
      href: str,
      origin: 'https://example.com:8000',
      username: 'user',
      password: 'pass',
      pathname: '/query/user',
      port: '8000',
      protocol: 'https:',
      search: '?name=Jonathan%20Smith&age=18&name=Akara',
      query: {
        name: ['Jonathan Smith', 'Akara'],
        age: '18',
      },
    }
  );
}

export async function testApplyPathnameParams() {
  await runFuncTestCases(applyPathnameParams, [
    {
      params: ['/user/:id/:prop', {id: 1, prop: 'age'}],
      expected: '/user/1/age',
    },
    {
      description: ['missing param gets removed'],
      params: ['/user/:id/:prop', {prop: 'age'}],
      expected: '/user/age',
    },
    {
      params: ['/user/{id}/{prop}', {id: 1, prop: 'age'}],
      expected: '/user/1/age',
    },
    {
      description: ['missing {param} gets removed'],
      params: ['/user/{id}/{prop}', {prop: 'age'}],
      expected: '/user/age',
    },
    {
      description: ['${param} format'],
      params: ['/user/${id}/${prop}', {id: 1, prop: 'age'}],
      expected: '/user/1/age',
    },
    {
      description: ['non-string pathname returns empty'],
      params: [undefined as any, {id: 1}],
      expected: '',
    },
    {
      description: ['no pathnameParams returns pathname as-is'],
      params: ['/user/1/age', undefined],
      expected: '/user/1/age',
    },
  ]);
}

export async function testConcatPath() {
  await runFuncTestCases(concatPath, [
    {
      description: ['empty input returns empty string'],
      params: [],
      expected: '',
    },
    {
      description: ['empty path items are ignored'],
      params: ['', undefined as any, null as any],
      expected: '',
    },
    {
      description: ['single root slash is preserved'],
      params: ['/'],
      expected: '/',
    },
    {
      description: ['single relative path keeps relative form'],
      params: ['a'],
      expected: 'a',
    },
    {
      description: ['single absolute path keeps leading slash'],
      params: ['/a'],
      expected: '/a',
    },
    {
      description: ['relative path items are joined with one slash'],
      params: ['a', 'b', 'c'],
      expected: 'a/b/c',
    },
    {
      description: ['nested path items are preserved'],
      params: ['a/b', 'c/d'],
      expected: 'a/b/c/d',
    },
    {
      description: ['leading slash from first path is preserved'],
      params: ['/a', 'b', 'c'],
      expected: '/a/b/c',
    },
    {
      description: ['trailing slash from last path is preserved'],
      params: ['a', 'b', 'c/'],
      expected: 'a/b/c/',
    },
    {
      description: ['leading and trailing slashes are both preserved'],
      params: ['/a', 'b', 'c/d', 'e/'],
      expected: '/a/b/c/d/e/',
    },
    {
      description: ['middle item slashes are normalized'],
      params: ['/a/', '/b/', '/c/'],
      expected: '/a/b/c/',
    },
    {
      description: ['empty middle item is ignored'],
      params: ['/a', '', 'b'],
      expected: '/a/b',
    },
    {
      description: ['origin only is preserved'],
      params: ['http://127.0.0.1:3000'],
      expected: 'http://127.0.0.1:3000',
    },
    {
      description: ['origin with pathname joins without breaking protocol slashes'],
      params: ['http://127.0.0.1:3000', '/api'],
      expected: 'http://127.0.0.1:3000/api',
    },
    {
      description: ['origin trailing slash and pathname leading slash are normalized'],
      params: ['http://127.0.0.1:3000/', '/api/'],
      expected: 'http://127.0.0.1:3000/api/',
    },
    {
      description: ['origin pathname prefix is preserved'],
      params: ['http://127.0.0.1:3000/base', '/api', 'users/'],
      expected: 'http://127.0.0.1:3000/base/api/users/',
    },
    {
      description: ['https origin with domain and port is preserved'],
      params: ['https://example.com:8443/', '/api', '/v1'],
      expected: 'https://example.com:8443/api/v1',
    },
    {
      description: ['only first item is treated as origin'],
      params: ['/proxy', 'http://example.com/api'],
      expected: '/proxy/http://example.com/api',
    },
  ]);
}

export async function testUrlPropsToHref() {
  await runFuncTestCases(urlPropsToHref, [
    {
      description: ['href takes priority over other props'],
      params: [{href: 'http://example.com/path?q=1'}],
      expected: 'http://example.com/path?q=1',
    },
    {
      description: ['origin + pathname + pathnameParams + query'],
      params: [
        {
          origin: 'http://127.0.0.1/url-prefix',
          pathname: '/user/:id/:prop',
          pathnameParams: {id: 1, prop: 'age'},
          query: {from: 1, to: true, suffix: ['a', 1]},
        },
      ],
      expected: 'http:/127.0.0.1/url-prefix/user/1/age?from=1&to=true&suffix=a&suffix=1',
    },
    {
      description: ['pathname only with pathnameParams and query'],
      params: [
        {
          pathname: '/api/debug/:action',
          pathnameParams: {action: 'echo'},
          query: {ts: 123},
        },
      ],
      expected: '/api/debug/echo?ts=123',
    },
    {
      description: ['pathname + query + hash'],
      params: [
        {
          pathname: '/user/:id/:prop',
          pathnameParams: {id: 1, prop: 'age'},
          query: {from: 1, to: true, suffix: ['a', 1]},
          hash: '#section',
        },
      ],
      expected: '/user/1/age?from=1&to=true&suffix=a&suffix=1#section',
    },
    {
      description: ['empty props returns empty concatPath result'],
      params: [{}],
      expected: '',
    },
  ]);
}

export async function testUrlPropsFromConfig() {
  const requestConfig = {
    origin: undefined,
    method: 'GET',
    headers: {
      'sec-fetch-site': 'same-origin',
      'sec-ch-ua-platform': '"macOS"',
      'trace-id': '00000000000000000000000000000000',
      connection: 'close',
      origin: 'https://pulse-gcp.qe2.conviva.com',
    },
    href: 'https://instant-filter-server-gcp.qe2.conviva.com/v1.0/ai-alerts/sensitivity?mode=app',
  };
  const {urlProps, restProps} = getUrlPropsFromConfig(requestConfig);
  const href = urlPropsToHref(urlProps);
  assert.equal(href, requestConfig.href);
  assert.equal(restProps.method, 'GET');
  assert.ok(!('href' in restProps));
}

export async function testUrlPropsToUrlInst() {
  await runFuncTestCases(
    (props: Parameters<typeof urlPropsToUrlInst>[0], options?: Parameters<typeof urlPropsToUrlInst>[1]) =>
      urlPropsToUrlInst(props, options),
    [
      {
        description: ['href with full url'],
        params: [{href: 'https://example.com:8080/path?q=1#h'}],
        expected: (url: URL) => url.port === '8080' && url.pathname === '/path' && url.hash === '#h',
      },
      {
        description: ['pathname with setDefaultOrigin'],
        params: [{pathname: '/api/user'}, {setDefaultOrigin: true}],
        expected: (url: URL) => url.pathname === '/api/user',
      },
      {
        description: ['pathname with pathnameParams'],
        params: [{pathname: '/user/:id', pathnameParams: {id: '42'}}, {setDefaultOrigin: true}],
        expected: (url: URL) => url.pathname === '/user/42',
      },
    ]
  );
}

export async function testUrlInstanceToProps() {
  await runFuncTestCases(urlInstanceToProps, [
    {
      description: ['full url with query and hash'],
      params: [new URL('https://example.com:8080/path?name=foo&age=18#section')],
      expected: {
        origin: 'https://example.com:8080',
        pathname: '/path',
        hash: '#section',
        query: {name: 'foo', age: '18'},
      },
    },
    {
      description: ['duplicate query keys merge to array'],
      params: [new URL('http://localhost/path?tag=a&tag=b')],
      expected: {origin: 'http://localhost', pathname: '/path', hash: '', query: {tag: ['a', 'b']}},
    },
    {
      description: ['no query returns undefined query'],
      params: [new URL('http://localhost/path')],
      expected: {origin: 'http://localhost', pathname: '/path', hash: ''},
    },
  ]);
}

export async function testToUrlInstance() {
  await runFuncTestCases(
    (input: Parameters<typeof toUrlInstance>[0]) => toUrlInstance(input),
    [
      {
        description: ['string with origin'],
        params: ['http://example.com/path'],
        expected: (url: URL) => url.hostname === 'example.com' && url.pathname === '/path',
      },
      {
        description: ['URL instance returns itself'],
        params: [new URL('http://example.com/test')],
        expected: (url: URL) => url.href === 'http://example.com/test',
      },
      {
        description: ['relative path string'],
        params: ['/relative/path'],
        expected: (url: URL) => url.pathname === '/relative/path',
      },
      {
        description: ['UrlProps with pathname and query'],
        params: [{pathname: '/api/v1', query: {key: 'val'}} as any],
        expected: (url: URL) => url.pathname === '/api/v1' && url.searchParams.get('key') === 'val',
      },
    ]
  );
}

export async function testEncodeQueryString() {
  await runFuncTestCases(encodeQueryString, [
    {params: [undefined], expected: ''},
    {params: [{a: '1', b: '2'}, false], expected: '?a=1&b=2'},
    {params: [{tag: ['x', 'y']}, false], expected: '?tag=x&tag=y'},
    {params: [{key: 'hello world'}, false], expected: '?key=hello%20world'},
    {params: [{a: undefined, b: '1'}, false], expected: '?b=1'},
    {description: ['encodes special characters'], params: [{q: 'a&b=c'}, false], expected: '?q=a%26b%3Dc'},
  ]);
}

export async function testDecodeQueryString() {
  await runFuncTestCases(decodeQueryString, [
    {params: ['a=1&b=2'], expected: {a: '1', b: '2'}},
    {params: ['?a=1&b=2'], expected: {a: '1', b: '2'}},
    {params: ['tag=x&tag=y'], expected: {tag: ['x', 'y']}},
    {params: ['key=hello+world'], expected: {key: 'hello world'}},
    {params: ['key=hello%20world'], expected: {key: 'hello world'}},
    {params: [''], expected: {}},
    {params: ['  '], expected: {}},
  ]);
}

export async function testRemoveLastSlash() {
  await runFuncTestCases(formatPathname, [
    {params: ['a', {leadingSlash: true, trailingSlash: true}], expected: '/a/'},
    {params: ['a', {leadingSlash: true, trailingSlash: false}], expected: '/a'},
    {params: ['a', {leadingSlash: false, trailingSlash: true}], expected: 'a/'},
    {params: ['a', {leadingSlash: false, trailingSlash: false}], expected: 'a'},
    {params: ['/a', {leadingSlash: true, trailingSlash: true}], expected: '/a/'},
    {params: ['/a', {leadingSlash: true, trailingSlash: false}], expected: '/a'},
    {params: ['/a', {leadingSlash: false, trailingSlash: true}], expected: 'a/'},
    {params: ['/a', {leadingSlash: false, trailingSlash: false}], expected: 'a'},
    {params: ['a/', {leadingSlash: true, trailingSlash: true}], expected: '/a/'},
    {params: ['a/', {leadingSlash: true, trailingSlash: false}], expected: '/a'},
    {params: ['a/', {leadingSlash: false, trailingSlash: true}], expected: 'a/'},
    {params: ['a/', {leadingSlash: false, trailingSlash: false}], expected: 'a'},
    {params: ['/a/', {leadingSlash: true, trailingSlash: true}], expected: '/a/'},
    {params: ['/a/', {leadingSlash: true, trailingSlash: false}], expected: '/a'},
    {params: ['/a/', {leadingSlash: false, trailingSlash: true}], expected: 'a/'},
    {params: ['/a/', {leadingSlash: false, trailingSlash: false}], expected: 'a'},
    {params: ['/a/b', {leadingSlash: true, trailingSlash: true}], expected: '/a/b/'},
    {params: ['/a/b', {leadingSlash: true, trailingSlash: false}], expected: '/a/b'},
    {params: ['/a/b', {leadingSlash: false, trailingSlash: true}], expected: 'a/b/'},
    {params: ['/a/b', {leadingSlash: false, trailingSlash: false}], expected: 'a/b'},
    {params: ['', {trailingSlash: true}], expected: '/'},
    {params: [undefined as any, {trailingSlash: true}], expected: '/'},
  ]);
}
