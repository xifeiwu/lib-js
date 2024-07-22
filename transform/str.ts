export default function escapeStringRegexp(str: string) {
  if (typeof str !== 'string') {
    throw new TypeError('Expected a string');
  }
  // Escape characters with special meaning either inside or outside character sets.
  // Use a simple backslash escape when it’s always valid, and a `\xnn` escape when the simpler form would be disallowed by Unicode patterns’ stricter grammar.
  return str.replace(/[|\\{}()[\]^$+*?.]/g, '\\$&').replace(/-/g, '\\x2d');
}

/** to camel case */
export function toCamelCase(str: string) {
  return str.replace(/[\s-](\w)/g, function (_m, letter) {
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
