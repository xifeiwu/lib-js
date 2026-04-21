import {isString} from './base';

export function getSequenceMatcher(target: string | Array<number>) {
  if (target.length === 0) {
    throw new Error(`target is Empty`);
  }
  const codes: number[] = isString(target)
    ? (target as string).split('').map(c => c.charCodeAt(0))
    : (target as Array<number>);
  let index = 0;
  function resetIndex() {
    index = 0;
  }
  return (n: number | string) => {
    n = isString(n) ? n.charCodeAt(0) : n;
    if (n === codes[index]) {
      index++;
    } else {
      /** reset index when current match fail */
      resetIndex();
    }
    const matched = index === codes.length;
    /** reset index when all matched success  */
    if (matched) {
      resetIndex();
    }
    return matched;
  };
}
