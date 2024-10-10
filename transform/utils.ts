import {isString} from '../utils';

export function stringToNumberArray(str: string) {
  if (!isString(str)) {
    return [];
  }
  return str.split('').map(char => char.charCodeAt(0));
}
