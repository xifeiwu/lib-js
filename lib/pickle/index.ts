import {Parser} from './parser';

export function parse<T = any>(str: Uint8Array) {
  return new Parser().parse<T>(str);
}

export {dumps} from './dump';
