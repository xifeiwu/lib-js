interface NumberFormatOption {
  decimals?: number;
  decPoint?: string;
  thousandsSep?: string;
}

/**
 * format number by adding thousands separaters and significant digits while rounding
 */
export function numberFormat(value: number, options?: NumberFormatOption) {
  options = {
    decimals: 2,
    decPoint: '.',
    thousandsSep: ',',
    ...(options ?? {}),
  };
  const {thousandsSep = ',', decPoint = '.'} = options;
  let decimals = options.decimals;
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
  units?: string[];
  kilo?: number;
  suffixSep?: string;
}
/**
 * Formats the value like a 'human-readable' number (i.e. '13 K', '4.1 M', '102', etc).
 *
 * For example:
 * If value is 123456789, the output would be 117.7 M.
 */
export const intWord = (value: number, options?: IntWordOption) => {
  const {units, kilo, decimals, decPoint, thousandsSep, suffixSep} = Object.assign(
    {
      units: ['', 'K', 'M', 'B', 'T'],
      kilo: 1000,
      decimals: 2,
      decPoint: '.',
      thousandsSep: ',',
      suffixSep: '',
    },
    options
  );
  let unit = units.length - 1;
  for (let i = 0; i < units.length; i++) {
    if (value < Math.pow(kilo, i + 1)) {
      unit = i;
      break;
    }
  }
  const humanized = value / Math.pow(kilo, unit);
  const suffix = units[unit] ? suffixSep + units[unit] : '';
  return numberFormat(humanized, {decimals, decPoint, thousandsSep}) + suffix;
};
/**
 * Formats the value like a 'human-readable' file size (i.e. '13 KB', '4.1 MB', '102 bytes', etc).
 *
 * For example:
 * If value is 123456789, the output would be 117.7 MB.
 */
export const filesize = (filesize, options?: Omit<IntWordOption, 'units'>) => {
  const defaultOptions: IntWordOption = {
    kilo: 1024,
    decimals: 2,
    decPoint: '.',
    thousandsSep: ',',
    suffixSep: '',
  };
  const mergedOptions = Object.assign(defaultOptions, options ? options : {});
  const {kilo, decPoint, thousandsSep, suffixSep} = mergedOptions;
  let {decimals} = mergedOptions;
  // kilo = kilo === undefined ? 1024 : kilo;
  if (filesize <= 0) {
    return '0 bytes';
  }
  // if (filesize < kilo && decimals === undefined) {
  //   decimals = 0;
  // }
  return intWord(filesize, {
    // units: ['bytes', 'KB', 'MB', 'GB', 'TB', 'PB'],
    units: ['B', 'KB', 'MB', 'GB', 'TB', 'PB'],
    kilo,
    decimals,
    decPoint,
    thousandsSep,
    suffixSep,
  });
};
