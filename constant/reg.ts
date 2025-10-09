import {LETTERS_BASE64} from './string';

const REG: {
  [key: string]: RegExp;
} = {
  mail: /^([\w-_]+(?:\.[\w-_]+)*)@(((?:[a-zA-Z0-9]+(?:-[a-zA-Z0-9]+)*)+\.){1,3}[a-z]{2,6})$/,
  ipOnly: /^([0-2]*[0-9]{1,2})\.([0-2]*[0-9]{1,2})\.([0-2]*[0-9]{1,2})\.([0-2]*[0-9]{1,2})$/,
  ipWithMask: /^([0-2]*[0-9]{1,2})\.([0-2]*[0-9]{1,2})\.([0-2]*[0-9]{1,2})\.([0-2]*[0-9]{1,2})(\/[0-9]+)?$/,
  domain: /^(?=^.{3,255}$)[a-zA-Z0-9][-a-zA-Z0-9]{0,62}(\.[a-zA-Z0-9][-a-zA-Z0-9]{0,62})+$/,
  phone: /^1[3|4|5|6|7|8|9]\d{9}$/,
  number: /^[0-9]+$/,
  base64url: /^[A-Za-z0-9_-]+$/,
};

export function getRegOf(key: string): RegExp {
  return REG[key];
}

// POST /posts/42/comments HTTP/1.1\r\n
export const REG_HTTP_REQUEST_FIRST_LINE =
  /^(get|post|put|patch|options|delete|head|connect)\s([^\s]+)\s(http\/\d\.\d)(?:\r\n)?$/i;

// HTTP/1.1 200 OK
export const REG_HTTP_RESPONSE_FIRST_LINE = /^(http\/\d\.\d)\s+([\d]+)\s+(.*)(?:\r\n)?$/i;

// HTTP header
export const REG_HTTP_HEADER = /^ *([^:]*): *(.*)(?:\r\n)?$/i;

export const REG_BASE64 = new RegExp(`[${LETTERS_BASE64}]+`);

/**
 * start of filter require context
 */
// /^.\/[^/]+(?<!entry).tsx$/
export const REG_STR_TSX_FILE_WITHOUT_ENTRY = `^\\./[^/]+(?<!entry)\\.tsx$`;
// /^.\/[^/]+\/entry.tsx$/
export const REG_STR_SUB_FOLDER_ENTRY_TSX = `^\\./[^/]+\/entry\\.tsx$`;
export const REG_CURRENT_LEVEL_TSX_FILE = /(^\.\/[^/]+(?<!entry|ignore)\.tsx$|^\.\/[^/]+\/entry\.tsx$)/;
/**
 * end of filter require context
 */
