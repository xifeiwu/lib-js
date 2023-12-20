export function parse(text: string, opt?: {
  delimiter?: string;
  newline?: string | RegExp;
  /** 每行有多少个元素 */
  colCnt?: number;
}): Array<Array<string>>;
export function serialize(rows: Array<Array<string | undefined>>, opt?: {
  delimiter?: string;
  newline?: string;
}): string;
