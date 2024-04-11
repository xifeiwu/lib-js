// Cookie rfc doc: https://datatracker.ietf.org/doc/html/rfc6265

import {isPlainObject, isString} from './utils';

/**
 * @param value value of set-cookie in the format of: H_PS_PSSID=40206; path=/; expires=Fri, 07-Mar-25 05:44:29 GMT; domain=.baidu.com
 * @returns new value
 */
//
export function cookieRewrite(value, property: 'domain' | 'path', rule: object | string) {
  if (Array.isArray(value)) {
    return value.map(it => {
      return cookieRewrite(it, property, rule);
    });
  }
  return value.replace(new RegExp('(;\\s*' + property + '=)([^;]+)', 'i'), (match, prefix, previousValue) => {
    let newValue: null | string = null;
    if (isString(rule)) {
      newValue = rule as string;
    } else if (isPlainObject(rule)) {
      if (Object.prototype.hasOwnProperty.call(rule, previousValue)) {
        newValue = rule[previousValue];
      } else if (Object.prototype.hasOwnProperty.call(rule, '*')) {
        newValue = rule['*'];
      }
    }
    if (newValue !== null) {
      return prefix + newValue;
    } else {
      return match;
    }
  });
}

export function cookieObjToStr(cookies: object) {
  const str = Object.entries(cookies)
    .map(([key, value]) => `${key}=${value}`)
    .join(';');
  return str;
}
