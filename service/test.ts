import {ExpectedAsFunc, FuncTestCase, InstanceTestCase, RunFuncOptions} from '../types';
import {getCallerInfo, isFunction} from './base';
import {assert} from './assert';

const log = console.log;
/**
 * Run allCases for one func
 * @param func
 * @param allCases
 * @param dryRun
 */
export async function runFuncTestCases<FuncType extends (...param: any) => any>(
  func: FuncType,
  allCases: Array<FuncTestCase<FuncType>>,
  options?: RunFuncOptions
) {
  // @ts-ignore TODO: browser not support __filename
  const callerInfo = getCallerInfo({excludePath: __filename});
  if (callerInfo) {
    const {funcName, fullPath, row, col} = callerInfo;
    log(`Will run test function ${funcName} at ${fullPath}:${row}:${col}`);
  }
  for (const oneCase of allCases) {
    const {ignore, description, params, expected, dryRun} = {...(options ?? {}), ...oneCase};
    if (ignore) {
      log('Ignore the case', ...description);
      continue;
    }
    if (description && description.length > 0) {
      log('Run the case', ...description);
    } else if (params) {
      log('Run the case', params);
    }
    // @ts-ignore
    const result = await func(...params);
    if (dryRun) {
      log(result);
    } else {
      if (isFunction(expected)) {
        assert((expected as ExpectedAsFunc<FuncType>)(result));
      } else {
        assert.deepEqual(result, expected);
      }
    }
  }
  log('All Success');
}

/**
 * Run allCases for one function of Cls instance
 * @param funcName
 * @param allCases
 * @param dryRun
 */
// {}
export async function runInstanceTestCase<Cls extends {[key: string]: Function | any}, Key extends string>(
  funcName: Key,
  allCases: Array<InstanceTestCase<Cls, Key>>,
  dryRun?: boolean
) {
  for (const oneCase of allCases) {
    const {instance, params, expected} = oneCase;
    if (!isFunction(instance[funcName])) {
      throw new Error(`Is not a function: ${funcName}`);
    }
    const results = await instance[funcName](...params);
    if (dryRun) {
      log(results);
    } else {
      assert.deepEqual(expected, results);
    }
  }
}
