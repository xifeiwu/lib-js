/**
 * Convert UrlProps to href string(make not contain origin),
 * there are three format for url expression:
 * 1. href string: 'http://localhost:3000/api/v1/users?name=John&age=20#hash'
 * 2. URL instance: new URL('http://localhost:3000/api/v1/users?name=John&age=20#hash')
 * 3. UrlProps: {
 *   origin: 'http://localhost:3000/prefix',
 *   pathname: '/api/v1/users',
 *   query: {
 *     name: 'John',
 *     age: 20,
 *   },
 *   hash: '#hash',
 * }
 * Each of them has their own advantages and disadvantages
 * 1. href string can be used directly in fetch or http.request, but it's not very flexiable for updating or modifying the url.
 * 2. URL is a standard for both fetch and http.request, its drawback is origin is must to have,
 *    but when client request to its original domain the origin is not needed.
 * 3. UrlProps is an json object, it's easy for save, transfer and compare, but it's not very standard for url expression.
 * All conversions:
 * toUrlInstance: UrlFormat -> URL instance
 * toUrlProps: UrlFormat -> UrlProps
 * urlPropsToHref: UrlProps -> href. url.href can be used for URL instance -> href
 */

import {UrlProps, NormalizedUrlProps, UrlFormat} from '../types';
import {customDeepMerge, isPlainObject, isString} from '../service';

const deepMerge = customDeepMerge({conflictSolution: {array: 'concat'}});

const DEFUALT_ORIGIN = 'http://undefined';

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
  // Support three format: /:param, /{param}, /${param}
  const reg = new RegExp('/\\$?{([^}]*)}|/:([^/]*)', 'g');
  const replacer = (_match: string, p1: string, p2: string) => {
    const p = p1 ? p1 : p2 ? p2 : '';
    // if (!Object.prototype.hasOwnProperty.call(pathnameParams, p)) {
    //   throw new Error(`${p} is not found in params`);
    // }
    if (Object.prototype.hasOwnProperty.call(pathnameParams, p)) {
      return '/' + pathnameParams[p];
    } else {
      return '';
    }
  };
  return pathname.replace(reg, replacer);
}

/**
 * Concat all parts of url, make sure there is only one / between each part
 * Will preserve the first /(last /) when first path startsWith /(last path endsWith /)
 * First param can be origin
 * @param pathList Parts of url with or without delimiter, such as, ['/a', 'b', 'c/d', 'e/']
 * @returns
 */
export function concatPath(...pathList: string[]) {
  pathList = pathList.filter(it => it && it.length > 0);
  let prefix = '';
  let suffix = '';
  if (pathList.length === 0) {
    return '';
  }
  if (pathList.length === 1) {
    return pathList[0];
  }
  let origin = '';
  const pathItem: string[] = [];
  for (let i = 0; i < pathList.length; i++) {
    let isOrigin = false;
    let part = pathList[i];
    if (i === 0) {
      if (part.startsWith('/')) {
        prefix = '/';
      } else if (originReg.test(part)) {
        isOrigin = true;
        if (part.endsWith('/')) {
          origin = part.substring(0, part.length - 1);
        } else {
          origin = part;
        }
      }
    } else if (i === pathList.length - 1) {
      if (part.endsWith('/')) {
        suffix = '/';
      }
    }
    if (!isOrigin) {
      if (part.startsWith('/')) {
        part = part.substring(1);
      }
      if (part.endsWith('/')) {
        part = part.substring(0, part.length - 1);
      }
      pathItem.push(part);
    }
  }
  return [prefix, [origin, ...pathItem].filter(it => it && it.length > 0).join('/'), suffix].join('');
}

/**
 * handle slash in pathname
 * pathname is '/' when it's not provided or is empty string
 * @param pathname pathname to format
 * @param options options to format pathname
 */
export function formatPathname(
  pathname: string,
  options?: {
    leadingSlash?: boolean;
    trailingSlash?: boolean;
  }
) {
  const {leadingSlash, trailingSlash} = options ?? {};
  if (pathname === undefined || pathname === null) {
    return pathname;
  }
  if (pathname === '') {
    if (leadingSlash || trailingSlash) {
      return '/';
    }
    return '';
  }
  if (pathname === '/') {
    return '/';
  }
  const startsWithSlash = pathname.startsWith('/');
  const endsWithSlash = pathname.endsWith('/');
  /** format pathname, remove leading and trailing slash */
  const parts = pathname.split('/').filter(Boolean);
  const shouldAppendPrefix = options?.leadingSlash ?? startsWithSlash;
  const shouldAppendSuffix = options?.trailingSlash ?? endsWithSlash;
  if (shouldAppendPrefix) {
    parts.unshift('');
  }
  if (shouldAppendSuffix) {
    parts.push('');
  }
  return parts.join('/');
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
 * `pathname` may incorrectly include a query string and/or a fragment. Split a clean
 * `path` (suitable for {@link applyPathnameParams} / `concatOriginWithPathname`), a
 * decoded `query` object, and a `hash` in URL form (leading `#`).
 */
function splitPathnameWithEmbeddedQueryAndHash(pathname: string): {
  path: string;
  query: UrlProps['query'] | undefined;
  hash: string | undefined;
} {
  let rest = pathname;
  let hash: string | undefined;
  const hashIndex = rest.indexOf('#');
  if (hashIndex >= 0) {
    hash = `#${rest.substring(hashIndex + 1)}`;
    rest = rest.substring(0, hashIndex);
  }
  const queryIndex = rest.indexOf('?');
  if (queryIndex < 0) {
    return {path: rest, query: undefined, hash};
  }
  const path = rest.substring(0, queryIndex);
  const qs = rest.substring(queryIndex + 1);
  const query = decodeQueryString(qs) as UrlProps['query'];
  return {path, query, hash};
}

export function urlPropsToHref(props: Partial<UrlProps>) {
  const {href, origin, pathname, query, hash, pathnameParams} = props;
  if (href) {
    return href;
  }
  let pathOnly = isString(pathname) ? pathname : '';
  let embeddedQuery: UrlProps['query'] | undefined;
  let embeddedHash: string | undefined;
  if (isString(pathname) && pathname) {
    const split = splitPathnameWithEmbeddedQueryAndHash(pathname);
    pathOnly = split.path;
    embeddedQuery = split.query;
    embeddedHash = split.hash;
  }
  let combinedPathname = pathOnly;
  if (pathnameParams) {
    combinedPathname = applyPathnameParams(pathOnly, pathnameParams);
  }
  const mergedQuery = deepMerge(embeddedQuery, query) as UrlProps['query'] | undefined;
  // props.hash, when set, wins over a hash embedded in pathname
  const mergedHash = hash !== undefined ? hash : embeddedHash;
  // hash should be placed at the end of the href
  const combinedHref = `${concatOriginWithPathname(
    origin,
    combinedPathname
  )}${encodeQueryString(mergedQuery, false)}${mergedHash ?? ''}`;
  return combinedHref;
}
export function urlPropsToUrlInst(props: Partial<UrlProps>, options?: {setDefaultOrigin?: boolean}) {
  const {setDefaultOrigin} = options ?? {};
  const href = urlPropsToHref(props);
  return new URL(href, setDefaultOrigin ? DEFUALT_ORIGIN : undefined);
}

/**
 * @deprecated by concatPath
 * @param origin
 * @param pathname
 * @returns
 */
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

/** string is in format of origin or href */
const originReg = /^[\w]+:\/\/[\w\.]+/;

export function getUrlPropsFromConfig<T extends UrlProps>(props: T) {
  const {href, origin, pathname, pathnameParams, query, hash, ...restProps} = props;
  return {
    urlProps: {href, origin, pathname, pathnameParams, query, hash},
    restProps,
  };
}

/**
 * @deprecated too complex, use urlPropsToHref or urlPropsToUrlInst instead
 * All kinds of convert:
 * normalizeUrlProps: UrlProps -> NormalizedUrlProps
 * urlPropsToHref: UrlProps -> NormalizedUrlProps -> href
 * toUrlInstance: UrlProps -> NormalizedUrlProps -> href -> urlInstance
 * urlInstanceToProps: urlInstance -> NormalizedUrlProps
 * toNormalizedUrlProps
 */
/**
 * @deprecated by toHref
 * Pass url props or any combination, and return a NormalizedUrlProps
 * @param props
 * @returns
 */
export function normalizeUrlProps(props: Partial<UrlProps>): NormalizedUrlProps {
  let {origin, href, pathname, pathnameParams, query, hash} = props;
  /**
   * Treat url as:
   * 1. stands for whole href if href is undefined, means Uniform Resource Identifier
   * 2. href without origin: pathname + query + bash, the same as header part of http protocol
   */
  // if (url !== undefined) {
  //   if (href === undefined) {
  //     if (origin === undefined) {
  //       if (originReg.test(url)) {
  //         /** as whole href */
  //         href = url;
  //       } else if (pathname === undefined) {
  //         /** as pathname + query + bash */
  //         pathname = url;
  //       }
  //     } else {
  //       if (!originReg.test(url)) {
  //         /** as pathname + query + bash */
  //         href = concatOriginWithPathname(origin, url);
  //       }
  //     }
  //   }
  // }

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
      const originProps = urlInstanceToProps(new URL(strToParse, DEFUALT_ORIGIN));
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
// export function urlPropsToHref(props: Partial<UrlProps>) {
//   let {origin = '', pathname = '/', query, hash} = normalizeUrlProps(props);
//   const href = `${concatOriginWithPathname(origin, pathname)}${encodeQueryString(query, false)}${hash ?? ''}`;
//   return href;
// }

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
  return new URL(url as string, DEFUALT_ORIGIN);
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
 * Convert any type of UrlFormat to UrlProps to a standard UrlProps object, like:
 * 1. unstandard UrlProps, its origin may contain pathname, and pathname may contain variable parameters,
 * {
 *   origin: 'http://localhost:3000/prefix',
 *   pathname: '/api/v1/users',
 *   query: {
 *     name: 'John',
 *     age: 20,
 *   },
 *   hash: '#hash',
 * }
 * or string: 'http://localhost:3000/api/v1/users?name=John&age=20#hash'
 * or URL instance: new URL('http://localhost:3000/api/v1/users?name=John&age=20#hash')
 * @param source
 * @returns
 */
export function toUrlProps(source: UrlFormat): UrlProps {
  let url: URL;
  if (isPlainObject(source)) {
    url = urlPropsToUrlInst(source as UrlProps);
    return url;
  } else {
    let hasOrigin = true;
    if (isString(source)) {
      if (!originReg.test(source as string)) {
        hasOrigin = false;
      }
      url = new URL(source as string, DEFUALT_ORIGIN);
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
 * @deprecated convert between UrlProps and NormalizedUrlProps is uncessary
 * Convert URL instance or string to NormalizedUrlProps
 * @param urlOrString
 * @returns
 */
export function toNormalizedUrlProps(urlOrString: UrlFormat): NormalizedUrlProps {
  return toUrlProps(urlOrString);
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

/**
 * deprecated by formatPathname
 * @param pathname
 * @returns
 */
export function removeLastSlash(pathname: string) {
  if (!pathname) {
    return '';
  }
  if (pathname.endsWith('/')) {
    return pathname.substring(0, pathname.length - 1);
  }
  return pathname;
}
