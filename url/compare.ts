import {UrlProps, UrlFormat, DeepEqualConfig, UrlQuery} from '../types';
import {deepEqual, unifyNull, isString} from '../service';
import {toNormalizedUrlProps} from './transform';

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
