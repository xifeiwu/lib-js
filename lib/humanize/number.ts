import {isNumber} from '../../service';

interface NumberFormatOption {
  decimals?: number;
  decPoint?: string;
  thousandsSep?: string;
}

const defaultNumberFormatConfig: NumberFormatOption = {
  decimals: 2,
  decPoint: '.',
  thousandsSep: ',',
};
/**
 * format number by adding thousands separaters and significant digits while rounding
 */
export function formatNumber(value: number, options?: NumberFormatOption) {
  const mergedOptions = {...defaultNumberFormatConfig, ...(options ?? {})};
  const {thousandsSep, decPoint} = mergedOptions;
  let decimals = mergedOptions.decimals;
  if (Number.isInteger(value)) {
    decimals = 0;
  }

  const sign = value < 0 ? '-' : '';
  value = Math.abs(+value || 0);

  const intPart = parseInt(value.toFixed(decimals), 10) + '';
  const j = intPart.length > 3 ? intPart.length % 3 : 0;

  return (
    sign +
    (j ? intPart.substring(0, j) + thousandsSep : '') +
    intPart.substring(j).replace(/(\d{3})(?=\d)/g, '$1' + thousandsSep) +
    (decimals
      ? decPoint +
        Math.abs(value - Number(intPart))
          .toFixed(decimals)
          .slice(2)
      : '')
  );
}

interface IntWordOption extends NumberFormatOption {
  units: string[];
  kilo: number;
  suffixSep?: string;
}
const defaultWordIntConfig: IntWordOption = {
  ...defaultNumberFormatConfig,
  units: ['', 'K', 'M', 'B', 'T'],
  kilo: 1000,
  suffixSep: '',
};
/**
 * Formats the value like a 'human-readable' number (i.e. '13 K', '4.1 M', '102', etc).
 *
 * For example:
 * If value is 123456789, the output would be 117.7 M.
 */
export const intToWord = (value: number, options?: Partial<IntWordOption>) => {
  const mergedOptions = {...defaultWordIntConfig, ...(options ?? {})};
  const {units, kilo, decimals, decPoint, thousandsSep, suffixSep} = mergedOptions;
  let unit = units.length - 1;
  for (let i = 0; i < units.length; i++) {
    if (value < Math.pow(kilo, i + 1)) {
      unit = i;
      break;
    }
  }
  const humanized = value / Math.pow(kilo, unit);
  const suffix = units[unit] ? suffixSep + units[unit] : '';
  return formatNumber(humanized, {decimals, decPoint, thousandsSep}) + suffix;
};

const defaultBytesConfig: IntWordOption = {
  ...defaultWordIntConfig,
  units: ['', 'K', 'M', 'G', 'T', 'P'],
  kilo: 1024,
  thousandsSep: '',
};
/**
 * Formats the value like a 'human-readable' file size (i.e. '13 KB', '4.1 MB', '102 bytes', etc).
 *
 * For example:
 * If value is 123456789, the output would be 117.7 MB.
 */
export const byteToWord = (filesize: number, options?: Pick<IntWordOption, 'units' | 'decimals'>) => {
  const mergedOptions = {...defaultBytesConfig, ...(options ?? {})};
  return intToWord(filesize, mergedOptions);
};

export function wordToByte(word: string | number, options?: Pick<IntWordOption, 'units'>) {
  if (isNumber(word)) {
    return word as number;
  }
  const mergedOptions = {...defaultBytesConfig, ...(options ?? {})};
  const {units, kilo} = mergedOptions;
  const chars = (word as string).split('').filter(it => it !== ' ');
  if (chars.length === 0) {
    return 0;
  }
  const lastChar = chars[chars.length - 1];
  const unitSuffixes = units.slice(1);
  const index = unitSuffixes.findIndex(it => lastChar.toUpperCase() === it);
  if (/[A-Za-z]/.test(lastChar) && index === -1) {
    throw new Error(
      `Invalid size unit "${lastChar}"; expected one of: ${unitSuffixes.join(', ')}`,
    );
  }
  const unit = index !== -1 ? index + 1 : 0;
  const value = parseFloat(chars.slice(0, -1).join(''));
  if (Number.isNaN(value)) {
    return 0;
  }
  return Math.pow(kilo, unit) * value;
}
