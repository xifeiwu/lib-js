import {Parser} from './parser';

export function pickleParse<T = any>(str: Uint8Array) {
  return new Parser().parse<T>(str);
}

export {dumps as pickleDumps} from './dump';
