import {customDeepMerge, deepMerge, isObject, isPlainObject, isString} from './utils';

// interface IUrl {
//   protocol: string; // => "http:"
//   host: string; // => "example.com:3000"
//   hostname: string; // => "example.com"
//   port: string; // => "3000"
//   pathname: string; // => "/pathname/"
//   hash: string; // => "#hash"
//   search: string; // => "?search=test"
//   query: {
//     [key: string]: string | string[];
//   }; // => {search: test}
//   origin: string; // => "http://example.com:3000"
// }

/**
 * All independent parts of url in format of JSON.
 * The advantage of this type is each part of url described seperately and easy for handling and compare.
 */
export interface UrlProps extends Partial<Pick<URL, 'href' | 'pathname' | 'hash'>> {
  /** For compatible with axios, url may stands for origin or pathname + query + hash */
  /** @deprecated will remove url property */
  url?: string;
  /** Not use URL['origin'] as it is readonly */
  origin?: string;
  query?: {[key: string]: any | Array<any>};
  /**
   * variable in path, support the format:
   * '/v1.0/{groupId}/memeber/{useId}'
   * or
   * '/v1.0/:groupId/memeber/:useId'
   */
  pathnameParams?: {
    [key: string]: any;
  };
}

/**
 * Replace params on pathname:
 * '/v1.0/{groupId}/memeber/{useId}'
 * or
 * '/v1.0/:groupId/memeber/:useId'
 */
export function applyPathnameParams(pathname: string, pathnameParams?: UrlProps['pathnameParams']) {
  if (!pathnameParams || !isPlainObject(pathnameParams)) {
    return pathname;
  }
  const reg = new RegExp('/{([^}]*)}|/:([^/]*)', 'g');
  const replacer = (_match: string, p1: string, p2: string) => {
    const p = p1 ? p1 : p2 ? p2 : '';
    // if (!Object.prototype.hasOwnProperty.call(pathnameParams, p)) {
    //   throw new Error(`${p} is not found in params`);
    // }
    if (Object.prototype.hasOwnProperty.call(pathnameParams, p)) {
      return '/' + pathnameParams[p];
    }
    return _match;
  };
  return pathname.replace(reg, replacer);
}

const defaultOrigin = 'http://undefine';
const originReg = /^[\w]+:\/\/[\w\.]+/;

/**
 * Convert query value to array for easy value concat(in format of array)
 * @param query
 */
function convertQueryValueToArray(query: UrlProps['query']) {
  if (!isObject(query)) {
    return query;
  }
  return Object.entries(query).reduce<UrlProps['query']>((sum, [key, value]) => {
    return {
      ...sum,
      [key]: Array.isArray(value) ? value : [value],
    };
  }, {});
}
/**
 * Convert UrlProps to href(if origin exist on props) or full pathname: /query?name=Jonathan%20Smith&age=18
 * Notice:
 * Merge props with pathname and query from origin
 * pathname can include origin part
 */
export function urlPropsToHref(props: Partial<UrlProps>) {
  let {origin = '', href, url, pathname} = props;
  if (url) {
    if (originReg.test(url) && !origin) {
      origin = url;
    } else if (!pathname) {
      pathname = url;
    }
  }
  // let {origin = defaultOrigin} = props;
  if (href === undefined) {
    let {pathnameParams, query = {}, hash = ''} = props;
    pathname = applyPathnameParams(pathname, pathnameParams);
    if (originReg.test(origin)) {
      const originProps = urlInstanceToProps(new URL(origin));
      /** Merge props with pathname and query from origin */
      if (originProps.pathname !== '/') {
        pathname = concatPath(originProps.pathname, pathname);
      }
      if (originProps.query) {
        query = customDeepMerge({mergeArraySolution: 'concat'})(
          convertQueryValueToArray(originProps.query),
          convertQueryValueToArray(query)
        );
      }
      origin = originProps.origin;
    }
    if (origin.startsWith('/')) {
      origin = origin.substring(1);
    }
    if (!pathname.startsWith('/')) {
      pathname = '/' + pathname;
    }
    href = `${origin ?? defaultOrigin}${pathname}${encodeQueryString(query, false)}${hash}`;
  }
  return href;
}

export function urlPropsToInstance(props: Partial<UrlProps>) {
  if (props.origin === undefined) {
    props = {
      ...props,
    };
  }
  const href = urlPropsToHref(props);
  return new URL(href);
}

export function toUrlInstance(url: string | URL | UrlProps) {
  if (url instanceof URL) {
    return url;
  }
  if (isString(url)) {
    return new URL(url as string);
  }
  return urlPropsToInstance(url as UrlProps);
}

export function urlInstanceToProps(url: URL) {
  const {href, origin, pathname, hash, searchParams} = url;
  const result: UrlProps = {href, origin, pathname, hash};
  if ([...searchParams.keys()].length > 0) {
    const query = [...searchParams.entries()].reduce<UrlProps['query']>((sum, [key, value]) => {
      if (Object.prototype.hasOwnProperty.call(sum, key)) {
        const previousValue = sum[key];
        sum[key] = [previousValue, value];
        return sum;
      } else {
        return {
          ...sum,
          [key]: value,
        };
      }
    }, {});
    result.query = query;
  }
  return result;
}

export function encodeQueryString(query: UrlProps['query'], trimQuestionMark = true): string {
  let cnt = 0;
  const ret = Object.entries(query).reduce<string>((sum, [key, value]) => {
    if (typeof value === 'undefined') {
      return sum;
    }
    const getOne = (key, value) => {
      const delimiter = cnt === 0 ? (trimQuestionMark ? '' : '?') : '&';
      cnt++;
      return `${delimiter}${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
    };
    if (Array.isArray(value)) {
      for (const v of value) {
        sum += getOne(key, v);
      }
    } else {
      // XXX: 如果 val = ‘’ 不需要 =
      // sum += delimiter + encodeURIComponent(key);
      // if (value !== '') {
      //   sum += '=' + encodeURIComponent(value);
      // }
      // cnt++;
      sum += getOne(key, value);
    }
    return sum;
  }, '');

  if (trimQuestionMark && ret.length > 0) {
    return ret.substring(1);
  }
  return ret;
}

/**
 * ref: https://github.com/Gozala/querystring
 * @param qs stands for queryString
 * @param sep seperate string, & as default
 * @param eq equal string, = as default
 * @param options
 */
export function decodeQueryString(
  qs: string,
  sep = '&',
  eq = '='
): {
  [key: string]: string | Array<string>;
} {
  const results: {
    [key: string]: string | Array<string>;
  } = {};
  qs = qs.trim();
  if (!isString(qs) || qs.length === 0) {
    return results;
  }
  try {
    qs = qs.startsWith('?') ? qs.substr(1) : qs;
    const regexp = /\+/g;
    qs.split(sep).forEach(it => {
      const x = it.replace(regexp, '%20');
      const idx = x.indexOf(eq);
      let kstr: string;
      let vstr: string;
      let k: string;
      let v: string;
      if (idx >= 0) {
        kstr = x.substr(0, idx);
        vstr = x.substr(idx + 1);
      } else {
        kstr = x;
        vstr = '';
      }
      k = decodeURIComponent(kstr);
      v = decodeURIComponent(vstr);
      if (!results.hasOwnProperty(k)) {
        results[k] = v;
      } else if (Array.isArray(results[k])) {
        (results[k] as Array<string>).push(v);
      } else {
        results[k] = [results[k] as string, v];
      }
    });
  } catch (error) {
    console.log('error in parseQueryString:');
    console.log(error);
  }
  return results;
}
/** 获取解析后的queryString */
export function getQuery(key: string): Array<string> | string | undefined;
export function getQuery(key: string, oneValue: boolean, search?: string): string | undefined;
export function getQuery(): {
  [key: string]: Array<string> | string;
};
export function getQuery(key?: string, oneValue?: boolean, search?: string) {
  if (typeof location === 'undefined') {
    return undefined;
  }

  const query = decodeQueryString(search || location.search);
  if (key) {
    if (Array.isArray(query[key]) && oneValue) {
      return query[key][0];
    }
    return query[key] ? query[key] : undefined;
  }
  return query;
}

export function removeLastSlash(pathname: string) {
  if (!pathname) {
    return '';
  }
  if (pathname.endsWith('/')) {
    return pathname.substring(0, pathname.length - 1);
  }
  return pathname;
}

/**
 * @deprecated by concatPath
 *
 * @param args Parts of url with or without delimiter, such as, ['/a', 'b', 'c/d', 'e/']
 * @returns
 */
export function normalizeUrl(...args: string[]) {
  return concatPath(...args);
}
/**
 * Concat all parts of url, preserve the first / and last /
 * @param pathList Parts of url with or without delimiter, such as, ['/a', 'b', 'c/d', 'e/']
 * @returns
 */
export function concatPath(...pathList: string[]) {
  pathList = pathList.filter(it => it && it.length > 0);
  const argLength = pathList.length;
  let prefix = '';
  let suffix = '';
  if (argLength > 0) {
    if (pathList[0].startsWith('/')) {
      pathList[0] = pathList[0].substring(1);
      prefix = '/';
    }
  }
  if (pathList.length > 1) {
    if (pathList[argLength - 1].endsWith('/')) {
      pathList[argLength - 1] = pathList[argLength - 1].substring(1);
      suffix = '/';
    }
  }
  return [
    prefix,
    pathList
      .join('/')
      .split('/')
      .filter(it => it)
      .join('/'),
    suffix,
  ].join('');
}
