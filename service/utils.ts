import {FilterItem} from '../types';
import {isString, isNumber, isFunction, isPlainObject, isRegExp} from './base';
import {deepEqual} from './deep';

export function matchFilter(filter: FilterItem, value: string | number | object) {
  let matched = false;
  if (isString(filter) || isNumber(filter)) {
    matched = filter === value;
  } else if (Array.isArray(filter)) {
    matched = filter.includes(value);
  } else if (isPlainObject(value)) {
    matched = deepEqual(filter, value);
  } else if (isRegExp(filter)) {
    matched = (filter as RegExp).test(value + '');
  } else if (isFunction(filter)) {
    matched = (filter as (value: any) => boolean)(value);
  }
  return matched;
}
export function matchFilters(filters: Array<FilterItem>, value: string | number | object) {
  let matched = false;
  for (const filter of filters) {
    matched = matchFilter(filter, value);
    if (matched) {
      return true;
    }
  }
  return false;
}

export function set<T extends object, P1 extends keyof T>(obj: T, params: [P1], value: any): T;
export function set<T extends object, P1 extends keyof T, P2 extends keyof T[P1]>(
  obj: T,
  params: [P1, P2],
  value: any
): T;
export function set<T extends object, P1 extends keyof T, P2 extends keyof T[P1], P3 extends keyof T[P1][P2]>(
  obj: T,
  params: [P1, P2, P3],
  value: any
): T;
export function set<
  T extends object,
  P1 extends keyof T,
  P2 extends keyof T[P1],
  P3 extends keyof T[P1][P2],
  P4 extends keyof T[P1][P2][P3],
>(obj: T, params: [P1, P2, P3, P4], value: any): T;
export function set<T extends object>(obj: T, params: Array<string | number>, value: any) {
  let current = obj;
  const paramsLength = params.length - 1;
  for (let i = 0; i < paramsLength; i++) {
    const key = params[i];
    if (current[key] === undefined) {
      current[key] = {};
      if (i + 1 < paramsLength) {
        const nextKey = params[i + 1];
        if (isNumber(nextKey)) {
          current[key] = [];
        }
      }
    }
    current = current[key];
  }
  current[params[paramsLength]] = value;
  return obj;
}

export function get<T extends object, P1 extends keyof T>(obj: T, params: [P1], defaultValue: any): any;
export function get<T extends object, P1 extends keyof T, P2 extends keyof T[P1]>(
  obj: T,
  params: [P1, P2],
  defaultValue: any
): any;
export function get<T extends object, P1 extends keyof T, P2 extends keyof T[P1], P3 extends keyof T[P1][P2]>(
  obj: T,
  params: [P1, P2, P3],
  defaultValue: any
): any;
export function get<
  T extends object,
  P1 extends keyof T,
  P2 extends keyof T[P1],
  P3 extends keyof T[P1][P2],
  P4 extends keyof T[P1][P2][P3],
>(obj: T, params: [P1, P2, P3, P4], defaultValue: any): any;
export function get<T extends object>(obj: T, params: Array<string | number>, defaultValue: any): any;
export function get<T extends object>(obj: T, params: Array<string | number>, defaultValue: any) {
  let index = 0;
  let current = obj;
  const paramsLength = params.length;
  while (index < paramsLength) {
    const key = params[index];
    if (current === undefined) {
      break;
    }
    if (current[key] === undefined) {
      current = undefined;
      break;
    }
    current = current[key];
    index++;
  }
  return current !== undefined ? current : defaultValue;
}

export function convertKeyToLowerCase<T extends object>(obj: T) {
  if (!obj) {
    return obj;
  }
  return Object.entries(obj).reduce<T>((sum, [key, value]) => {
    return {
      ...sum,
      [key.toLocaleLowerCase()]: value,
    };
  }, {} as T);
}

/**
 * Concat all parts of url, like the logic of path.join on nodejs.
 * preserve the first / if the first param startsWith /, and the last / if the last param startsWith /
 * @param args Parts of url with or without delimiter, such as, ['/a', 'b', 'c/d', 'e/']
 * @returns
 */
export function joinPath(...args: string[]) {
  args = args.filter(it => it.length > 0);
  const argLength = args.length;
  let prefix = '';
  let suffix = '';
  if (argLength > 0) {
    if (args[0].startsWith('/')) {
      args[0] = args[0].substring(1);
      prefix = '/';
    }
  }
  if (args.length > 1) {
    if (args[argLength - 1].endsWith('/')) {
      args[argLength - 1] = args[argLength - 1].substring(1);
      suffix = '/';
    }
  }
  return [
    prefix,
    args
      .join('/')
      .split('/')
      .filter(it => String(it).length > 0)
      .join('/'),
    suffix,
  ].join('');
}
