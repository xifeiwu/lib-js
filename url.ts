import {UrlProps, NormalizedUrlProps, UrlFormat, DeepEqualConfig, UrlQuery} from './types';
import {customDeepMerge, deepEqual, unifyNull, isObject, isPlainObject, isString} from './service';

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

export function concatOriginWithPathname(origin: string, pathname: string) {
  if (!isString(origin)) {
    if (originReg.test(pathname)) {
      origin = pathname;
      pathname = '';
    } else {
      origin = '';
    }
  }
  if (!isString(pathname)) {
    pathname = '';
  }
  if (origin.endsWith('/')) {
    origin = origin.substring(0, origin.length - 1);
  }
  if (!pathname.startsWith('/')) {
    pathname = '/' + pathname;
  }
  return origin + pathname;
}
/**
 * Replace params on pathname:
 * '/v1.0/{groupId}/memeber/{useId}'
 * or
 * '/v1.0/:groupId/memeber/:useId'
 */
export function applyPathnameParams(pathname: string, pathnameParams?: UrlProps['pathnameParams']) {
  if (!isString(pathname)) {
    return '';
  }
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
/** string is in format of origin or href */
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

export function getUrlPropsFromConfig<T extends UrlProps>(props: T) {
  const {href, origin, pathname, pathnameParams, query, hash, url, ...restProps} = props;
  return {
    urlProps: {href, origin, pathname, pathnameParams, query, hash, url},
    restProps,
  };
}

/**
 * All kinds of convert:
 * normalizeUrlProps: UrlProps -> NormalizedUrlProps
 * urlPropsToHref: UrlProps -> NormalizedUrlProps -> href
 * toUrlInstance: UrlProps -> NormalizedUrlProps -> href -> urlInstance
 * urlInstanceToProps: urlInstance -> NormalizedUrlProps
 * toNormalizedUrlProps
 */
const deepMerge = customDeepMerge({conflictSolution: {array: 'concat'}});
/**
 * Pass url props or any combination, and return a NormalizedUrlProps
 * @param props
 * @returns
 */
export function normalizeUrlProps(props: Partial<UrlProps>): NormalizedUrlProps {
  let {origin, href, url, pathname, pathnameParams, query, hash} = props;
  /**
   * Treat url as:
   * 1. stands for whole href if href is undefined, means Uniform Resource Identifier
   * 2. href without origin: pathname + query + bash, the same as header part of http protocol
   */
  if (url !== undefined) {
    if (href === undefined) {
      if (origin === undefined) {
        if (originReg.test(url)) {
          /** as whole href */
          href = url;
        } else if (pathname === undefined) {
          /** as pathname + query + bash */
          pathname = url;
        }
      } else {
        if (!originReg.test(url)) {
          /** as pathname + query + bash */
          href = concatOriginWithPathname(origin, url);
        }
      }
    }
  }

  /**
   * Parse and get every part of href, priority:
   * href, origin, pathname
   */
  const strToParse = href ?? origin ?? pathname;
  if (strToParse !== undefined) {
    if (originReg.test(strToParse)) {
      const originProps = urlInstanceToProps(new URL(strToParse));
      /** Merge props with pathname and query from origin */
      if (!pathname) {
        pathname = originProps.pathname;
      } else {
        pathname = concatPath(originProps.pathname, pathname);
      }
      if (!query) {
        query = originProps.query;
      } else {
        query = deepMerge(originProps.query, query);
      }
      if (!hash && originProps.hash) {
        hash = originProps.hash;
      }
      origin = originProps.origin;
    } else {
      const originProps = urlInstanceToProps(new URL(strToParse, defaultOrigin));
      if (!pathname) {
        pathname = originProps.pathname;
      }
      if (!query) {
        query = originProps.query;
      } else {
        query = deepMerge(originProps.query, query);
      }
      if (!hash && originProps.hash) {
        hash = originProps.hash;
      }
    }
  }
  if (pathnameParams) {
    pathname = applyPathnameParams(pathname, pathnameParams);
  }
  return {
    origin,
    pathname,
    query,
    hash,
  };
}
/**
 * Convert UrlProps to href(if origin exist), or pathname + query + bash
 */
export function urlPropsToHref(props: Partial<UrlProps>) {
  let {origin = '', pathname = '/', query, hash} = normalizeUrlProps(props);
  const href = `${concatOriginWithPathname(origin, pathname)}${encodeQueryString(query, false)}${hash ?? ''}`;
  return href;
}

/**
 * Convert url props of any combination to URL instance
 * @param url
 * @returns
 */
export function toUrlInstance(url: UrlFormat) {
  /** as URL */
  if (url instanceof URL) {
    return url;
  }
  /** as UrlProps */
  if (!isString(url)) {
    url = urlPropsToHref(url as UrlProps);
  }
  // if (!originReg.test(url as string)) {
  // url = concatOriginWithPathname(defaultOrigin, url as string);
  // }
  return new URL(url as string, defaultOrigin);
}

/**
 * @deprecated by toUrlInstance
 * @param props
 * @returns
 */
export function urlPropsToInstance(props: Partial<UrlProps>) {
  // if (props.origin === undefined) {
  //   props = {
  //     ...props,
  //   };
  // }
  // const href = urlPropsToHref(props);
  // return new URL(href, props.origin ?? defaultOrigin);
  return toUrlInstance(props);
}

/**
 * @deprecated by toNormalizedUrlProps
 * @param source
 * @returns
 */
export function toUrlProps(source: UrlFormat): NormalizedUrlProps {
  let url: URL;
  if (isPlainObject(source)) {
    return normalizeUrlProps(source as UrlProps);
  } else {
    let hasOrigin = true;
    if (isString(source)) {
      if (!originReg.test(source as string)) {
        hasOrigin = false;
      }
      url = new URL(source, defaultOrigin);
    } else {
      url = source as URL;
    }
    const result = urlInstanceToProps(url);
    if (!hasOrigin) {
      delete result.origin;
    }
    return result;
  }
}

/**
 * Convert URL instance or string to NormalizedUrlProps
 * @param urlOrString
 * @returns
 */
export function toNormalizedUrlProps(urlOrString: UrlFormat): NormalizedUrlProps {
  return toUrlProps(urlOrString);
}

/**
 * The query value parsed is always string
 */
function convertQuery(query: UrlQuery) {
  const items = Object.entries(query);
  return items.reduce((sum, item) => {
    const [key, value] = item;
    return {
      ...sum,
      [key]: Array.isArray(value) ? value.map(String).sort() : String(value),
    };
  }, {});
}

interface CompareConfig extends DeepEqualConfig {
  ignore?: boolean;
}
interface UrlTargetCompareOptions {
  ignoreOrigin?: boolean;
  queryCompare?: CompareConfig;
}
export function isSameUrlTarget(url1: UrlFormat, url2?: UrlFormat, compareOptions?: UrlTargetCompareOptions) {
  if (url2 === undefined) {
    return false;
  }
  const {ignoreOrigin, queryCompare} = compareOptions ?? {};
  const url1Props = toNormalizedUrlProps(url1);
  const url2Props = toNormalizedUrlProps(url2);
  /** Should compare hash or not? */
  if (url1Props.pathname !== url2Props.pathname) {
    return false;
  }
  if (!ignoreOrigin && url1Props.origin !== url2Props.origin) {
    return false;
  }
  const query1 = unifyNull(url1Props.query);
  const query2 = unifyNull(url2Props.query);
  if ((Number(!!query1) ^ Number(!!query2)) === 1) {
    return false;
  }
  if (query1 && query2) {
    if (!deepEqual(convertQuery(query1), convertQuery(query2), queryCompare)) {
      return false;
    }
  }
  return true;
}

interface RequestCompareOptions extends UrlTargetCompareOptions {
  /** Ignore comparison and return false(not equal) */
  ignore?: boolean;
  ignoreMethodCompare?: boolean;
  dataCompare?: CompareConfig;
}
interface RequestOptions<DataType = any> extends UrlProps {
  method?: string;
  data?: DataType;
}
function isSameMethod(m1?: string, m2?: string) {
  if (isString(m1) && isString(m2)) {
    return m1.trim().toLowerCase() === m2.trim().toLowerCase();
  }
  return m1 === m2;
}
/**
 * @returns sameUrl and same requestBody
 */
export function isSameRequest(
  options1: RequestOptions,
  options2?: RequestOptions,
  compareOptions?: RequestCompareOptions
) {
  if (!options2) {
    return false;
  }
  const {ignore, ignoreMethodCompare, dataCompare} = compareOptions ?? {};
  if (ignore) {
    return false;
  }
  if (!ignoreMethodCompare && !isSameMethod(options1.method ?? 'get', options2.method ?? 'get')) {
    return false;
  }
  if (!isSameUrlTarget(options1, options2, compareOptions)) {
    return false;
  }
  if (!dataCompare.ignore && !deepEqual(unifyNull(options1.data), unifyNull(options2.data), dataCompare)) {
    return false;
  }
  return true;
}

export function urlInstanceToProps(url: URL): NormalizedUrlProps {
  const {href, origin, pathname, hash, searchParams} = url;
  const result: NormalizedUrlProps = {origin, pathname, hash};
  if ([...searchParams.keys()].length > 0) {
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
    result.query = query;
  }
  return result;
}

export function encodeQueryString(query: UrlProps['query'], trimQuestionMark = true): string {
  let cnt = 0;
  if (!query) {
    return '';
  }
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
