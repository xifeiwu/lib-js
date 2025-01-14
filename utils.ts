import {getRandomBase64String} from './transform';
import {DeepEqualConfig} from './types';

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

export function toString(value: any) {
  if (isString(value)) {
    return value;
  }
  if (isObject(value)) {
    return JSON.stringify(value);
  }
  return String(value);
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
 * Deep merge several params value into a totally new object.
 * NOTICE:
 * All Params should be object with same type(Array or PlainObject), or the merged value is the last one
 * If type is not object, latter value will override previous value
 */
// export function deepMerge<T, U>(source1: T, source2: U): T & U;
// export function deepMerge<T, U, V>(source1: T, source2: U, source3: V): T & U & V;
// export function deepMerge<T, U, V, W>(source1: T, source2: U, source3: V, source4: W): T & U & V & W;
// export function deepMerge(...sources: any[]): any;
export const deepMerge: DeepMerge = customDeepMerge();
interface DeepMerge {
  <T, U>(source1: T, source2: U): T & U;
  <T, U, V>(source1: T, source2: U, source3: V): T & U & V;
  <T, U, V, W>(source1: T, source2: U, source3: V, source4: W): T & U & V & W;
  (...sources: any[]): any;
}

type ValueType = 'instance' | 'plainObject' | 'array' | 'primtiveValue' | 'undefined';
type HandleConflictWay = 'override' | 'concat' | 'merge';
interface MergeOptions {
  /**
   * The only way of handle cross-ValueType conflict is override
   * There are serveral value types:
   * 1. instance, will override previous value anyway
   * 2. plainObject, if previous is plainObject,will merge, else will override
   * 3. array, will override if previous is not array, else depends on handleConflictWay
   */
  // handleConflictWay?: HandleConflictWay;
  conflictSolution?: {
    array?: HandleConflictWay;
    object?: HandleConflictWay;
    primitive?: Exclude<HandleConflictWay, 'merge'>;
  };
  undefinedAsPrimitive?: boolean;
}

/**
 *
 * @param options
 * @returns
 */
export function customDeepMerge(options?: MergeOptions): DeepMerge {
  const {
    conflictSolution: {array: arraySolution = 'concat', primitive: primitiveSolution = 'override'} = {},
    undefinedAsPrimitive,
  } = options ?? {};
  function getValueType(value: any): ValueType {
    if (Array.isArray(value)) {
      return 'array';
    }
    if (isPlainObject(value)) {
      return 'plainObject';
    }
    if (!undefinedAsPrimitive && value === undefined) {
      return 'undefined';
    }
    return 'primtiveValue';
  }
  return function deepMerge(
    ...args: Array<{
      [key: string]: any;
    }>
  ) {
    /** Only object is mergeable */
    const filteredArgs = args.filter(it => isObject(it));
    const [firstArg] = filteredArgs;
    if (filteredArgs.length === 0) {
      return undefined;
    }
    if (!isObject(firstArg)) {
      return firstArg;
    }
    const firstArgIsArray = Array.isArray(firstArg);
    const result: object | Array<any> = firstArgIsArray ? [] : {};
    const combineValue = (preValue: any, value: any) => {
      if (isDate(value)) {
        return new Date(value.getTime());
      } else if (isRegExp(value) || isFormData(value) || isFunction(value) || null) {
        return value;
      } else {
        const preValueType = getValueType(preValue);
        const valueType = getValueType(value);
        if (preValueType === 'undefined') {
          return value;
        }
        if (valueType === 'array') {
          if (arraySolution === 'concat') {
            if (preValueType === 'array') {
              return [...preValue, ...value];
            } else {
              return [preValue, ...value];
            }
          } else if (arraySolution === 'merge') {
            if (preValueType === 'array') {
              return deepMerge(preValue, value);
            }
          }
          return value;
        } else if (valueType === 'plainObject') {
          if (preValueType === 'plainObject') {
            return deepMerge(preValue, value);
          }
          return value;
        } else if (valueType === 'primtiveValue') {
          if (primitiveSolution === 'concat') {
            if (preValueType === 'array') {
              return [...preValue, value];
            } else {
              return [preValue, value];
            }
          }
          return value;
        }
        /** undefined can not override previous value by default */
      }
      return preValue;
    };
    for (const it of filteredArgs) {
      for (const [key, value] of Object.entries(it)) {
        result[key] = combineValue(result[key], value);
      }
    }
    return result;
  };
}

/** deep clone value with any type  */
export function deepClone<T = any>(origin: T): T {
  if (isDate(origin)) {
    return new Date((origin as Date).getTime()) as T;
  } else if (isArray(origin)) {
    return (origin as Array<any>).map(deepClone) as T;
  } else if (isPlainObject(origin)) {
    return Object.entries(origin).reduce<object>((sum, [key, value]) => {
      sum[key] = deepClone(value);
      return sum;
    }, {}) as T;
  } else {
    return origin;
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

interface GlobalState {
  /** use which one as refer, default is first one */
  refer?: 'larger' | 'first';
  /** count of compare action */
  compareCnt?: number;
  /** stack used to store unequal key */
  unEqualKeyStack?: Array<Key>;
  /** record max compared depth of object */
  maxDepth?: number;
}
const defaultGlobalState: GlobalState = {
  refer: 'larger',
  compareCnt: 0,
  unEqualKeyStack: [],
  maxDepth: 0,
};

type Key = string | number;
/**
 * deep compare two variable
 * @param source1
 * @param source2
 * @param ignoreKeysList
 * @param config
 * @returns
 */
export function deepEqual(
  source1: any,
  source2: any,
  config: DeepEqualConfig = {},
  globalState: GlobalState = {
    refer: 'larger',
    compareCnt: 0,
    unEqualKeyStack: [],
    maxDepth: 0,
  }
): boolean {
  const {
    debug = false,
    maxPrintDepth = Number.NaN,
    includeObjectKeys,
    excludeObjectKeys,
    keyStack = [],
    depth = 0,
  } = config;
  if (depth === 0) {
    /** fullfill default value for globalState at first */
    globalState = Object.assign({...defaultGlobalState}, globalState);
  }
  globalState.maxDepth = Math.max(depth, globalState.maxDepth);
  globalState.compareCnt++;
  let isEqual = false;
  let unEqualKey: string | number | undefined;
  const includeKeys = isPlainObject(includeObjectKeys) ? Object.keys(includeObjectKeys) : null;
  /** only use exclude keys when include keys is not set */
  const excludeKeys =
    includeKeys === null && isPlainObject(excludeObjectKeys) ? Object.keys(excludeObjectKeys) : null;
  if (isObject(source1) && isObject(source2)) {
    const keys1 = Object.keys(source1);
    const keys2 = Object.keys(source2);
    const length1 = keys1.length;
    const length2 = keys2.length;
    /** make sure source1 is larger or equal than source2 */
    if (globalState.refer === 'larger' && length2 > length1) {
      return deepEqual(source2, source1, config, globalState);
    }
    /** find item not equal */
    const item = keys1
      .filter(key => {
        if (excludeKeys) {
          return !excludeKeys.includes(key);
        } else if (includeKeys) {
          return includeKeys.includes(key);
        } else {
          return true;
        }
      })
      .find(key => {
        const equal = deepEqual(
          source1[key],
          source2[key],
          {
            includeObjectKeys: includeKeys ? includeObjectKeys[key] : undefined,
            excludeObjectKeys: excludeKeys ? excludeObjectKeys[key] : undefined,
            debug,
            depth: depth + 1,
            keyStack: keyStack.concat(key),
          },
          globalState
        );
        if (!equal) {
          unEqualKey = key;
        }
        return !equal;
      });
    isEqual = !item;
  } else if (isDate(source1) && isDate(source2)) {
    isEqual = (source1 as Date).getTime() === (source2 as Date).getTime();
  } else {
    isEqual = source1 === source2;
  }
  if (!isEqual) {
    globalState.unEqualKeyStack.push(unEqualKey);
    if (debug && depth === 0) {
      const {maxDepth, compareCnt, unEqualKeyStack} = globalState;
      const keyStack = unEqualKeyStack.reverse();
      console.log({maxDepth, compareCnt, keyStack});
      const [v1, v2] = keyStack
        .slice(0, Number.isNaN(maxPrintDepth) ? keyStack.length : maxPrintDepth)
        .reduce<[any, any]>(
          (sum, key) => {
            if (key === undefined) {
              return sum;
            }
            let [obj1, obj2] = sum;
            if (obj1 && isObject(obj1) && hasOwnProperty(obj1, key)) {
              obj1 = obj1[key];
            } else {
              obj1 = undefined;
            }
            if (obj2 && isObject(obj2) && hasOwnProperty(obj2, key)) {
              obj2 = obj2[key];
            } else {
              obj2 = undefined;
            }
            return [obj1, obj2];
          },
          [source1, source2]
        );
      console.log(v1);
      console.log(v2);
    }
  }
  return isEqual;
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

export type FilterItem = string | number | object | RegExp | ((value: any) => boolean);
export function matchFilter(filter: FilterItem, value: string | number | object) {
  let matched = false;
  if (isString(filter) || isNumber(filter)) {
    matched = filter === value;
  } else if (isPlainObject(value)) {
    matched = deepEqual(filter, value);
  } else if (isRegExp(filter)) {
    matched = (filter as RegExp).test(value + '');
  } else if (isFunction(filter)) {
    matched = (filter as (value: any) => boolean)(value);
  }
  return matched;
}
export function matchFilters(filters: Array<FilterItem>, value: string | number) {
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
  P4 extends keyof T[P1][P2][P3]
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
  P4 extends keyof T[P1][P2][P3]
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
