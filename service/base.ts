import {getRandomBase64String} from '../transform';

export function isNumber(val: any) {
  return typeof val === 'number' && !isNaN(parseFloat(val + '')) && isFinite(val);
}

export function isInteger(n: any) {
  return Number.isInteger(n);
}

export function isString(s: any) {
  return typeof s === 'string' || s instanceof String;
}

export function isBoolean(v: any) {
  return typeof v === 'boolean';
}

export function isDate(val: any) {
  return Object.prototype.toString.call(val) === '[object Date]';
}

export function isFile(val: any) {
  return Object.prototype.toString.call(val) === '[object File]';
}

export function isBlob(val: any) {
  return Object.prototype.toString.call(val) === '[object Blob]';
}

export function isBuffer(obj: any) {
  return (
    obj != null &&
    obj.constructor != null &&
    typeof obj.constructor.isBuffer === 'function' &&
    obj.constructor.isBuffer(obj)
  );
}

export function isObject(val: any) {
  return val !== null && typeof val === 'object';
}
export function isPlainObject(obj: any) {
  const hasOwn = Object.prototype.hasOwnProperty;
  if (!obj || Object.prototype.toString.call(obj) !== '[object Object]') {
    return false;
  }

  const hasOwnConstructor = hasOwn.call(obj, 'constructor');
  const hasIsPrototypeOf =
    obj.constructor && obj.constructor.prototype && hasOwn.call(obj.constructor.prototype, 'isPrototypeOf');
  // Not own constructor property must be Object
  if (obj.constructor && !hasOwnConstructor && !hasIsPrototypeOf) {
    return false;
  }

  // Own properties are enumerated firstly, so to speed up,
  // if last one is own, then all properties are own.
  let key;
  for (key in obj) {
    /**/
  }

  return typeof key === 'undefined' || hasOwn.call(obj, key);
}

export function isRegExp(obj: any) {
  return obj instanceof RegExp;
}
export function isError(obj: any) {
  return obj instanceof Error;
}

export function isUndefined(val: any) {
  return typeof val === 'undefined';
}

export function isFunction(val: any) {
  const toStr = Object.prototype.toString.call(val);
  return toStr === '[object Function]' || toStr === '[object AsyncFunction]';
}

export function isAsyncFunction(val: any) {
  const toString = Object.prototype.toString;
  const toStr = toString.call(val);
  return toStr === '[object AsyncFunction]';
}

export function isArray(arr: any) {
  if (typeof Array.isArray === 'function') {
    return Array.isArray(arr);
  }
  return Object.prototype.toString.call(arr) === '[object Array]';
}

export function isArrayBuffer(val: any) {
  return Object.prototype.toString.call(val) === '[object ArrayBuffer]';
}

/**
 * @param value
 * @param strict
 * @returns
 */
export function toNumber(value: any, strict = false): number | undefined {
  if (isNumber(value)) {
    return value;
  }
  if (isString(value)) {
    const result = parseInt(value as string);
    if (isNumber(result)) {
      return result;
    }
  }
  if (strict) {
    throw new Error(`Error, Not Number Format: ${value}`);
  }
  return undefined;
}

/**
 * Convert from (float, string) to Integer
 * @param value
 * @param solution
 * @returns
 */
export function toInteger(value: any, solution?: 'floor' | 'ceil' | 'round') {
  solution = solution ?? 'floor';
  const num = toNumber(value);
  return Math[solution](num);
}

export function getSubstring(value: string, maxLength?: number) {
  if (maxLength === undefined) {
    return value;
  }
  if (maxLength > 0) {
    return value.substring(0, maxLength);
  }
  return value;
}
export function toString(value: any, options?: {maxLength?: number}): string {
  const {maxLength} = options ?? {};
  let result;
  if (isString(value)) {
    result = value as string;
  } else if (isObject(value)) {
    result = JSON.stringify(value);
  }
  result = value + '';
  return getSubstring(result, maxLength);
}

/**
 * Checking if the Uint8Array exists and if it does, it returns a function that checks if the
 * thing passed in is an instance of Uint8Array
 *
 * @param {TypedArray}
 *
 * @returns {Array}
 */
// eslint-disable-next-line func-names
export const isTypedArray = (TypedArray => {
  // eslint-disable-next-line func-names
  return thing => {
    return TypedArray && thing instanceof TypedArray;
  };
})(typeof Uint8Array !== 'undefined' && Object.getPrototypeOf(Uint8Array));

export function isFormData(val: any) {
  // @ts-ignore to make it useable on nodejs
  return typeof FormData !== 'undefined' && val instanceof FormData;
}

export function isArrayBufferView(val: any) {
  let result;
  if (typeof ArrayBuffer !== 'undefined' && ArrayBuffer.isView) {
    result = ArrayBuffer.isView(val);
  } else {
    result = val && val.buffer && val.buffer instanceof ArrayBuffer;
  }
  return result;
}

export function isURLSearchParams(val: any) {
  // @ts-ignore to make it useable on nodejs
  return typeof URLSearchParams !== 'undefined' && val instanceof URLSearchParams;
}

export function hasOwnProperty(obj, prop) {
  return Object.prototype.hasOwnProperty.call(obj, prop);
}

/**
 * Determine if a value is a Stream
 *
 * @param {*} val The value to test
 *
 * @returns {boolean} True if value is a Stream, otherwise false
 */
// export const isStream = val => isObject(val) && isFunction(val.pipe);

export function startsWith(str: string, prefix: string) {
  return str.indexOf(prefix) === 0;
}

/**
 * @deprecated replaced by Object.entries()
 * Iterate over an Array or an Object invoking a function for each item.
 *
 * If `obj` is an Array callback will be called passing
 * the value, index, and complete array for each item.
 *
 * If 'obj' is an Object callback will be called passing
 * the value, key, and complete object for each property.
 *
 * @param {Object|Array} obj The object to iterate
 * @param {Function} fn The callback to invoke for each item
 */
export function forEach(
  obj: Array<any> | {[key: string]: any} | null | undefined,
  fn: (value: any, key: number | string, obj: object) => void
) {
  // Don't bother if no value provided
  if (obj === null || obj === undefined) {
    return;
  }

  // Force an array if not already something iterable
  if (typeof obj !== 'object') {
    /*eslint no-param-reassign:0*/
    obj = [obj];
  }

  if (Array.isArray(obj)) {
    // Iterate over array values
    for (let i = 0, l = obj.length; i < l; i++) {
      fn.call(null, obj[i], i, obj);
    }
  } else {
    // Iterate over object keys
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        fn.call(null, obj[key], key, obj);
      }
    }
  }
}

/**
 * @param key
 * @param ignoreKeysList
 * @returns ignore, whether this key should be ignored; ignoreKeysList is new ignore list for its child props
 */
function matchIgnoreKeys(
  key: string | number,
  ignoreKeysList?: (string | number)[][]
): {ignore: boolean; ignoreKeysList?: (string | number)[][]} {
  if (!Array.isArray(ignoreKeysList) || ignoreKeysList.length === 0) {
    return {ignore: false};
  }
  let ignore = false;
  const newIgnoreKeysList = ignoreKeysList.reduce<(string | number)[][]>((sum, it) => {
    if (!Array.isArray(it) || it.length === 0) {
      return sum;
    }
    if (key === it[0]) {
      it = it.slice(1);
      if (it.length === 0) {
        ignore = true;
      }
      sum.push(it);
    }
    return sum;
  }, []);
  return {
    ignore,
    ignoreKeysList: newIgnoreKeysList,
  };
}

/**
 * override property of object(to) from corresponding key of object(from)
 * @param to
 * @param from
 * @returns
 */
export function overrideObj(to: {[key: string]: any}, from: {[key: string]: any}) {
  if (isPlainObject(to) && isPlainObject(from)) {
    Object.entries(to).forEach(([key, value]) => {
      if (isPlainObject(value) && isPlainObject(from[key])) {
        overrideObj(value, from[key]);
      } else if (from[key] !== undefined) {
        to[key] = from[key];
      }
    });
  }
  return to;
}

/*
 * frequency control
 * @param fn {function}  the function to be called
 * @param delay  {number}    time delay to run the function
 * @param immediate  {bool} run on setTimeout or not
 * @param _debounce if controlled by last call or not
 * @return {function}实际调用函数
 */
export function throttle<T extends (...args: any[]) => void>(
  fn: T,
  delay: number,
  immediate: boolean,
  _debounce?: boolean
): T {
  // 当前时间
  let curr = +new Date();
  let last_call = 0;
  let last_exec = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let diff = 0;
  // @ts-ignore
  let context: any = this;
  let args: any[] = [];
  function exec() {
    last_exec = curr;
    fn.apply(context, args);
  }
  return function (...args_: any[]) {
    curr = +new Date();
    // @ts-ignore
    context = this as any;
    args = args_;
    diff = curr - (_debounce ? last_call : last_exec) - delay;
    if (timer) {
      clearTimeout(timer);
    }
    if (_debounce) {
      if (!immediate) {
        timer = setTimeout(exec, delay);
      } else if (diff >= 0) {
        exec();
      }
    } else {
      if (diff >= 0) {
        exec();
      } else if (!immediate) {
        timer = setTimeout(exec, -diff);
      }
    }
    last_call = curr;
  } as any;
}
export function Throttled(delay: number, immediate: boolean, _debounce?: boolean) {
  return function createDecorator(target: any, key: string, descriptor: PropertyDescriptor) {
    Object.defineProperty(
      target,
      key,
      Object.assign(descriptor, {
        value: throttle(target[key], delay, immediate, _debounce),
      })
    );
  };
}

/**
 * pick props from obj
 * @param obj
 * @param keys
 * @returns
 */
export function pickProps(
  obj: {
    [key: string]: any;
  } = {},
  keys: string[]
) {
  const res: {
    [key: string]: any;
  } = {};
  keys.forEach(k => {
    res[k] = obj[k];
  });
  return res;
}
// 等待ms毫秒
export async function waitFor(ms: number) {
  return new Promise<void>(resolve => {
    setTimeout(() => {
      resolve();
    }, ms);
  });
}

export function removeEmptyValue(obj: object) {
  Object.keys(obj).forEach(key => {
    if (obj[key] === undefined) {
      delete obj[key];
    }
  });
  return obj;
}

export async function calDuration<T>(promise: Promise<T>) {
  const start = Date.now();
  const result = await promise;
  const end = Date.now();
  return {result, timeCost: end - start};
}
export async function printDuration<T>(promise: Promise<T>, label: string) {
  const {result, timeCost} = await calDuration(promise);
  console.log(`${label}: ${timeCost}`);
  return result;
}

export function getRandomInt(max: number) {
  return Math.floor(Math.random() * max);
}
export function uuid(targetLength = 32) {
  return getRandomBase64String(targetLength);
  /** use timestamp ad part content to avoid duplicate id */
  // const timeStr = Date.now().toString(16);
  // const minRandomLength = 10;
  // const needAppendTime = timeStr.length + minRandomLength < targetLength;
  // const randomLength = needAppendTime ? targetLength - timeStr.length : targetLength;
  // const timeSuffix = needAppendTime ? timeStr : '';
  // return (
  //   Array(randomLength)
  //     .fill(0)
  //     .map(it => getRandomInt(base64Map.length))
  //     .map(index => base64Map[index])
  //     .join('') + timeSuffix
  // );
}

export function unifyEmpty(value: any, targetValue: null | undefined) {
  if (value === undefined || value === null) {
    return targetValue;
  } else if (Array.isArray(value) && value.length === 0) {
    return targetValue;
  } else if (isPlainObject(value)) {
    if (Object.keys(value).length === 0) {
      return targetValue;
    }
  }
  return value;
}
/**
 * Should be null: empty object, array with length equal 0, undefined
 * In some cases empty object has the same meaning as undefined, such as
 * URL.searchParams.query, or empty json payload
 */
export function unifyNull(value: any) {
  return unifyEmpty(value, null);
}

export function unifyUndefined(value: any) {
  return unifyEmpty(value, undefined);
}

const errStackReg = / *at *([^\( ]*) *\(([^)]*)\) *$/;
export function getCallerInfo(options?: {excludePath?: string}) {
  const {excludePath} = options ?? {};
  const stack = new Error().stack.split('\n');
  const callStack: {
    fullPath: string;
    funcName: string;
    row: string;
    col: string;
  }[] = [];
  for (const line of stack) {
    const result = errStackReg.exec(line);
    if (!result) {
      continue;
    }
    const [_, funcName, fileAndLoc] = result;
    const splited = fileAndLoc.split(':');
    const col = splited.pop();
    const row = splited.pop();
    const fullPath = splited.join('');
    callStack.push({
      fullPath,
      funcName,
      row,
      col,
    });
  }
  const excludes = [__filename];
  if (excludePath) {
    excludes.push(excludePath);
  }
  const callerInfo = callStack.find(it => {
    return !excludes.includes(it.fullPath);
  });
  if (!callerInfo) {
    return null;
  }
  return callerInfo;
}
