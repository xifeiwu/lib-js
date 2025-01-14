import {isObject, isString} from './service';

export function clsx(...argv: Array<string | Array<string> | {[key: string]: boolean}>): string {
  if (!Array.isArray(argv)) {
    return '';
  }
  const classList = argv.reduce<string[]>((sum, it) => {
    if (isString(it) || Array.isArray(it)) {
      return sum.concat(it as string | string[]);
    } else if (isObject(it)) {
      return sum.concat(
        Object.entries(it)
          .filter(([_key, value]) => {
            return value;
          })
          .map(([key, _value]) => key)
      );
    }
    return sum;
  }, []);
  return classList.filter(it => it).join(' ');
}
