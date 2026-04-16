import {isPlainObject} from '../service';

export default function escapeStringRegexp(str: string) {
  if (typeof str !== 'string') {
    throw new TypeError('Expected a string');
  }
  // Escape characters with special meaning either inside or outside character sets.
  // Use a simple backslash escape when it’s always valid, and a `\xnn` escape when the simpler form would be disallowed by Unicode patterns’ stricter grammar.
  return str.replace(/[|\\{}()[\]^$+*?.]/g, '\\$&').replace(/-/g, '\\x2d');
}

/** to camel case */
export function toCamelCase(
  str: string,
  options?: {
    includeFirstLetter?: boolean;
  }
) {
  const {includeFirstLetter} = options ?? {};
  const reg = includeFirstLetter ? /(?:^|[\s-_])(\w)/g : /[\s-_](\w)/g;
  return str.replace(reg, function (_m, letter) {
    return letter.toUpperCase();
  });
}
export function camel2hyphen(str: string) {
  return str
    .replace(/[A-Z]/g, (match: string) => {
      return '-' + match.toLowerCase();
    })
    .toLowerCase();
}
export function hyphen2camel(str: string) {
  return str.toLowerCase().replace(/-[a-z]/g, (match: string) => {
    return match.slice(1).toUpperCase();
  });
}

/**
 * Truncates a string if it is longer than the specified number of characters.
 * Truncated strings will end with a translatable ellipsis sequence ('…').
 */
export function truncatechars(str: string, length: number) {
  if (str.length <= length) {
    return str;
  }
  return str.slice(0, length) + '…';
}

/**
 * Truncates a string after a certain number of words.
 * Newlines within the string will be removed.
 */
export function truncatewords(str: string, numWords: number) {
  const words = str.split(' ');
  if (words.length < numWords) {
    return str;
  }
  return words.slice(0, numWords).join(' ') + '…';
}

export function convertObjectToCjsExport(info: object) {
  const lines = Object.entries(info).map(([key, value]) => {
    const line = `module.exports.${key} = ${
      isPlainObject(value) || Array.isArray(value) || typeof value === 'string'
        ? JSON.stringify(value)
        : value
    }`;
    return line;
  });
  return lines.join('\n');
}

export function prettyCurlCommand(command: string) {
  const reg = / *(-[XHd]) +(.*?)(?=(?: *-[XHd]|$))/g;
  const lines: string[] = [];
  let position = 0;
  let execRes;
  while ((execRes = reg.exec(command)) !== null) {
    // console.log(execRes);
    const [matched, option, value] = execRes;
    const {index} = execRes;
    const parts: string[] = [];
    if (position < index) {
      parts.push(command.substring(position, index));
    }
    position = index + matched.length;
    parts.push(option.trim());
    let finalValue = value.trim();
    if (option === '-d') {
      let jsonStr = finalValue;
      const res = /' *(.*) *'/.exec(jsonStr);
      if (res) {
        jsonStr = res[1];
      }
      /** As for content-type of application/json, the data is string, so try to parse to JSON for pretty console */
      try {
        finalValue = JSON.parse(jsonStr);
      } catch {
        /** Ignore */
      }
    }
    parts.push(`'${isPlainObject(finalValue) ? JSON.stringify(finalValue, null, 2) : finalValue}'`);
    lines.push(parts.join(' '));
  }
  return lines.join(' \\\n');
}
