/**
 * Deep merge several params value into a totally new object.
 * NOTICE:
 * All Params should be object with same type(Array or PlainObject), or the merged value is the last one
 * If type is not object, latter value will override previous value
 */
// export function deepMerge<T, U>(source1: T, source2: U): T & U;
// export function deepMerge<T, U, V>(source1: T, source2: U, source3: V): T & U & V;
// export function deepMerge<T, U, V, W>(source1: T, source2: U, source3: V, source4: W): T & U & V & W;

import {DeepEqualConfig} from '../types';
import {
  hasOwnProperty,
  isArray,
  isDate,
  isFormData,
  isFunction,
  isObject,
  isPlainObject,
  isRegExp,
} from './base';

interface DeepMerge {
  <T, U>(source1: T, source2: U): T & U;
  <T, U, V>(source1: T, source2: U, source3: V): T & U & V;
  <T, U, V, W>(source1: T, source2: U, source3: V, source4: W): T & U & V & W;
  (...sources: any[]): any;
}

type ValueType = 'instance' | 'plainObject' | 'array' | 'primtiveValue' | 'undefined';
type HandleConflictWay =
  | 'override' // Use the latter value when both sides define the same key.
  | 'concat' // Concatenate both values. Mainly useful for array conflicts.
  | 'merge'; // Recursively merge both values. Only supported for mergeable values.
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
 * @param options
 * @returns
 */
export function customDeepMerge(options?: MergeOptions): DeepMerge {
  const {
    conflictSolution: {array: arraySolution = 'override', primitive: primitiveSolution = 'override'} = {},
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
    if (filteredArgs.length === 0) {
      return undefined;
    }
    const [firstArg] = filteredArgs;
    if (!isObject(firstArg)) {
      return firstArg;
    }
    const firstArgIsArray = Array.isArray(firstArg);
    const result: object | Array<any> = firstArgIsArray ? [] : {};
    const combineValue = (preValue: any, value: any) => {
      if (isDate(value)) {
        return new Date(value.getTime());
      } else if (
        isRegExp(value) ||
        isFormData(value) ||
        isFunction(value) ||
        value === null ||
        value === undefined
      ) {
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
          } else {
            return value;
          }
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

export const deepMerge: DeepMerge = customDeepMerge();
export const deepMergeByConcat: DeepMerge = customDeepMerge({
  conflictSolution: {array: 'concat', primitive: 'concat'},
});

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
