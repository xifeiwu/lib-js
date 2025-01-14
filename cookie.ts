// Cookie rfc doc: https://datatracker.ietf.org/doc/html/rfc6265
// Node module [cookies](https://github.com/pillarjs/cookies/blob/master/index.js)

import {isBoolean, isNumber, isPlainObject, isString} from './service';

interface CookieProps {
  name: string;
  value: string | number;
  path?: string;
  expires?: Date;
  maxAge?: number;
  domain?: string;
  httpOnly?: boolean;
  priority?: string;
  sameSite?: boolean | string;
  secure?: boolean;
  partitioned?: boolean;
}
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

export function cookiePropsToStr(props: CookieProps) {
  const {name, value, maxAge, path, domain, priority, sameSite, secure, httpOnly, partitioned} = props;
  let {expires} = props;
  if (!expires && isNumber(maxAge)) {
    expires = new Date(Date.now() + this.maxAge);
  }
  const cookieStr = [
    `${name}=${value}`,
    path ? `path=${path}` : null,
    expires ? expires.toUTCString() : null,
    domain ? `domain=${domain}` : null,
    priority ? priority.toLowerCase() : null,
    isString(sameSite) ? sameSite.toString() : isBoolean(sameSite) ? 'strict' : null,
    secure ? 'secure' : null,
    httpOnly ? 'httponly' : null,
    partitioned ? 'partitioned' : null,
  ]
    .filter(it => it !== null)
    .join('; ');
  return cookieStr;
}
