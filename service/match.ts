import {isNumber} from './base';

export function getSequenceMatcher(target: string | Array<number>) {
  if (target.length === 0) {
    throw new Error(`target is Empty`);
  }
  let index = 0;
  function resetIndex() {
    index = 0;
  }
  return (n: number | string) => {
    n = !isNumber(n) ? Buffer.from(n as string)[0] : n;
    if (n === target[index]) {
      index++;
    } else {
      /** reset index when current match fail */
      resetIndex();
    }
    const matched = index === target.length;
    /** reset index when all matched success  */
    if (matched) {
      resetIndex();
    }
    return matched;
  };
}
