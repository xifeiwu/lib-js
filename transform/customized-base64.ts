import {LETTERS_BASE64} from '../constant';
import {stringToNumberArray} from './utils';

/**
 * @deprecated by base64url
 * Just for internal use, this map is not the same as commonly used base64 map
 */
export const base64Chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ+_';
/**
 * @deprecated by BASE64_CHARS
 */
export const base64url = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export function uuid(targetLength = 32) {
  return getRandomBase64String(targetLength);
}

export function getBase64CharByIndex(index: number) {
  return LETTERS_BASE64[index % LETTERS_BASE64.length];
}

/**
 * @deprecated by getRandomBase64Str
 */
export function getRandomBase64String(size: number) {
  let i = 0;
  const chars: string[] = [];
  while (i < size) {
    chars.push(getBase64CharByIndex(Math.floor(Math.random() * LETTERS_BASE64.length)));
    i++;
  }
  return chars.join('');
}
export function getRandomBase64Str(size: number) {
  return getRandomBase64String(size);
}

/**
 * @deprecated by getSequentialBase64Str
 */
export function getSequentialBase64String(size: number) {
  let result = LETTERS_BASE64;
  while (result.length < size) {
    result += LETTERS_BASE64;
  }
  return result.substring(0, size);
}
export function getSequentialBase64Str(size: number) {
  return getSequentialBase64String(size);
}

export function getBase64Str(size: number, options?: {way: 'random' | 'sequential'}) {
  const {way = 'sequential'} = options ?? {};
  if (way === 'sequential') {
    return getSequentialBase64Str(size);
  }
  return getRandomBase64Str(size);
}

export function getBase64StrGenerator(options?: {way: 'random' | 'sequential'}) {
  const generator = (size: number) => {
    const {way = 'sequential'} = options ?? {};
    if (way === 'sequential') {
      return getSequentialBase64Str(size);
    }
    return getRandomBase64Str(size);
  };
  return generator;
}

export function getSequentialBase64Array(size: number) {
  return stringToNumberArray(getSequentialBase64String(size));
}

/**
 * @deprecated by getSequentialBase64Array
 * @param size
 * @returns
 */
export function getBufferByBase64Code(size: number) {
  const codeOfBase64 = LETTERS_BASE64.split('').map(char => {
    return char.charCodeAt(0);
  });
  const uint8 = new Uint8Array(size);
  let cnt = 0;
  while (cnt < size) {
    uint8[cnt] = codeOfBase64[cnt % codeOfBase64.length];
    cnt++;
  }
  return uint8;
}

export function getBufferListByBase64Code(config: {bufSize: number; listSize: number}): Uint8Array[] {
  const codeOfBase64 = LETTERS_BASE64.split('').map(char => {
    return char.charCodeAt(0);
  });
  const {bufSize, listSize} = config;
  const results: Uint8Array[] = [];
  let cnt = 0;
  while (cnt < listSize) {
    const uint8 = new Uint8Array(bufSize);
    uint8.fill(codeOfBase64[cnt % codeOfBase64.length]);
    results.push(uint8);
    cnt++;
  }
  return results;
}

/**
 * 3位16进制转为2位数64进制
 */
export function from16To64(str: string) {
  if (str.length % 3 !== 0) {
    throw new Error(`length of base16 string should be devided by 3`);
  }
  const length = str.length;
  let end = length;
  let res = '';
  while (end > 0) {
    const start = end > 3 ? end - 3 : 0;
    const subStr = str.slice(start, end);
    const value = parseInt(subStr, 16);
    const first = value % 64;
    const second = Math.floor(value / 64);
    res = LETTERS_BASE64[second] + LETTERS_BASE64[first] + res;
    end = end - 3;
  }
  return res;
}

/** 2位数64进制转为3位16进制， */
export function from64To16(str: string) {
  if (str.length % 2 !== 0) {
    throw new Error(`length of base16 string should be devided by 3`);
  }
  const length = str.length;
  let end = length;
  let res = '';
  while (end > 0) {
    const start = end > 2 ? end - 2 : 0;
    const subStr = str.slice(start, end);
    const second = LETTERS_BASE64.indexOf(subStr[0]);
    const first = LETTERS_BASE64.indexOf(subStr[1]);
    if (second + first <= -2) {
      throw new Error(`${subStr} is not a base64 string`);
    }
    const value = second * 64 + first;
    const strValue = value.toString(16);
    const prefixZero = new Array(3 - strValue.length).fill('0').join('');
    res = prefixZero + strValue + res;
    end = end - 2;
  }
  return res;
}

export function toBase64Url(str: string) {
  // UTF-8 → bytes
  const bytes = new TextEncoder().encode(str);
  // bytes → base64
  let binary = '';
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  const base64 = btoa(binary);
  // base64 → base64url (URL-safe, no padding)
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export function fromBase64Url(b64url: string) {
  // base64url → base64
  let base64 = b64url.replace(/-/g, '+').replace(/_/g, '/');
  // re-pad to length % 4 === 0
  base64 += '==='.slice((base64.length + 3) % 4);
  // base64 → bytes
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  // bytes → UTF-8 string
  return new TextDecoder().decode(bytes);
}
