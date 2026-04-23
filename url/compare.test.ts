import {runFuncTestCases} from '../service';
import {isSameUrlTarget, diffUrlTarget} from './compare';

export async function testIsSameUrlTarget() {
  const href = 'http://elif.site/api/debug/echo?delay=3&show=true&p1=5&p1=3';
  const standard = {
    origin: 'http://elif.site',
    pathname: '/api/debug/echo',
    query: {
      delay: 3,
      show: true,
      p1: [3, 5],
    },
  };
  await runFuncTestCases(isSameUrlTarget, [
    {
      description: ['href vs UrlProps with same target'],
      params: [href, standard],
      expected: true,
    },
    {
      description: ['undefined url2 returns false'],
      params: [href, undefined],
      expected: false,
    },
    {
      description: ['different pathname returns false'],
      params: ['http://elif.site/api/debug/echo', {origin: 'http://elif.site', pathname: '/api/debug/other'}],
      expected: false,
    },
    {
      description: ['different origin returns false'],
      params: ['http://elif.site/api', {origin: 'http://other.site', pathname: '/api'}],
      expected: false,
    },
    {
      description: ['ignoreOrigin skips origin comparison'],
      params: ['http://elif.site/api', {origin: 'http://other.site', pathname: '/api'}, {ignoreOrigin: true}],
      expected: true,
    },
    {
      description: ['same pathname without query'],
      params: ['http://elif.site/api', {origin: 'http://elif.site', pathname: '/api'}],
      expected: true,
    },
  ]);
}

export async function testDiffUrlTarget() {
  await runFuncTestCases(diffUrlTarget, [
    {
      description: ['undefined url2 returns false'],
      params: ['http://example.com/path', undefined],
      expected: false,
    },
    {
      description: ['same url returns false'],
      params: ['http://example.com/path?a=1', 'http://example.com/path?a=1'],
      expected: false,
    },
    {
      description: ['different pathname returns pathname diff'],
      params: ['http://example.com/a', 'http://example.com/b'],
      expected: {pathname: ['/a', '/b']},
    },
    {
      description: ['different origin returns origin diff'],
      params: ['http://a.com/path', 'http://b.com/path'],
      expected: {origin: ['http://a.com', 'http://b.com']},
    },
    {
      description: ['different query returns query diff'],
      params: ['http://example.com/path?a=1', 'http://example.com/path?a=2'],
      expected: {query: [{a: '1'}, {a: '2'}]},
    },
  ]);
}
