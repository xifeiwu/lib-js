import { isNumber, isString } from "./common";


export function isImage(fileName: string) {
  const fileNameArr = fileName.split('.');
  let extFileName = fileNameArr.pop();

  if (extFileName) {
    extFileName = extFileName.toLowerCase();
  }

  switch (extFileName) {
    case 'gif':
    case 'png':
    case 'jpeg':
    case 'jgp':
      return true;
  }
  return false;
}
/** 数字转字符串格式化 */
export function numberToString(
  n: number,
  opt: {
    maxSuffix?: number;
  }
) {
  if (isString(n)) {
    return n;
  }
  if (!isNumber(n)) {
    return '';
  }
  const {maxSuffix} = opt;
  const s = n.toString();
  if (isNumber(maxSuffix)) {
    const splitted = s.split('.');
    if (splitted.length >= 2) {
      const suffix = splitted[splitted.length - 1];
      if (suffix.length >= (maxSuffix as number)) {
        splitted[splitted.length - 1] = suffix.slice(0, maxSuffix as number);
        return splitted.join('.');
      }
    }
  }
  return s;
}

export function assert(condition: boolean, msg?: string) {
  if (!condition) {
    throw new Error(`${msg}`);
  }
}