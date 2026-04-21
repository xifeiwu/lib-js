// import {getPlatformInfo} from './runtime';
import {isString, isNumber} from '../service';

/**
 * yyyy-MM-dd
 * yyyy-MM-dd hh:mm:ss.SSS
 * yyyy-MM-ddThh:mm:ss.SSS
 */
export function parseDateString(val: string): Date {
  // if (getPlatformInfo().safari === true) {
  //   /** It is just for compatible of safari, will lose ms precision after this convert. */
  //   val = val.replace(/[-T]/g, m => (m === '-' ? '/' : ' ')).replace(/\.\d+/, '');
  // }
  return new Date(val);
}
export function toDate(date: string | number | Date): Date {
  if (isString(date)) {
    date = parseDateString(date as string);
  } else if (isNumber(date)) {
    date = new Date(date);
  } else {
    date = new Date(date);
  }
  return date;
}

function getTimeZone() {
  const tzOffset = -new Date().getTimezoneOffset();
  const sign = tzOffset >= 0 ? '+' : '-';
  const pad = n => String(Math.floor(Math.abs(n))).padStart(2, '0');
  const offsetHours = pad(tzOffset / 60);
  const offsetMinutes = pad(tzOffset % 60);
  const tzStr = sign + offsetHours + ':' + offsetMinutes;
  return tzStr;
}
/**
 * transfer to formated date string
 * @date timestamp of date
 * @fmt the format of result, such as yyyy-MM-dd hh:mm:ss.SSS, yyyy-MM-ddThh:mm:ssz
 */
export function formatDate(date: string | number | Date | null, fmt: string) {
  if (!date) {
    return '';
  }

  date = toDate(date);
  if (!(date instanceof Date)) {
    return '';
  }

  const o: {
    [key: string]: any;
  } = {
    'M+': date.getMonth() + 1, // 月份
    'd+': date.getDate(), // 日
    'h+': date.getHours(), // 小时
    'm+': date.getMinutes(), // 分
    's+': date.getSeconds(), // 秒
    'q+': Math.floor((date.getMonth() + 3) / 3), // 季度
    'S+': date.getMilliseconds(), // 毫秒
  };
  if (/(y+)/.test(fmt)) {
    fmt = fmt.replace(RegExp.$1, (date.getFullYear() + '').substr(4 - RegExp.$1.length));
  }
  if (/(z)$/.test(fmt)) {
    fmt = fmt.replace(RegExp.$1, getTimeZone());
  }
  for (const k in o) {
    if (new RegExp('(' + k + ')').test(fmt)) {
      fmt = fmt.replace(
        RegExp.$1,
        RegExp.$1.length === 1 ? o[k] + '' : ((k === 'S+' ? '000' : '00') + o[k]).substr(('' + o[k]).length)
      );
    }
  }
  return fmt;
}

/**
 * @deprecated by formatDt for more better function expression
 */
export function getDateWithFormat(fmt: string, date?: string | number | Date) {
  return formatDate(date ?? new Date(), fmt);
}
/**
 * @deprecated by formatDt for naming convention
 */
export function getDtStrInFormat(fmt?: string, date?: string | number | Date) {
  return formatDate(date ?? new Date(), fmt ?? 'yyyy-MM-ddThh:mm:ssz');
}

/**
 * @deprecated by toDtStr as its param is more flexible
 * especially when you don't want to specify the format
 */
export function formatDt(fmt?: string, date?: string | number | Date) {
  return formatDate(date ?? new Date(), fmt ?? 'yyyy-MM-ddThh:mm:ss.SSSz');
}

export function toDtStr(date?: string | number | Date, fmt?: string) {
  fmt = fmt ?? 'yyyy-MM-ddThh:mm:ss.SSSz';
  return formatDate(date ?? new Date(), fmt);
}

export function getDate(d: Date | number | string): Date {
  d = toDate(d);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function toLocalISOString(date = new Date()) {
  const tzOffset = -date.getTimezoneOffset();
  const sign = tzOffset >= 0 ? '+' : '-';
  const pad = n => String(Math.floor(Math.abs(n))).padStart(2, '0');
  const offsetHours = pad(tzOffset / 60);
  const offsetMinutes = pad(tzOffset % 60);
  return (
    date.getFullYear() +
    '-' +
    pad(date.getMonth() + 1) +
    '-' +
    pad(date.getDate()) +
    'T' +
    pad(date.getHours()) +
    ':' +
    pad(date.getMinutes()) +
    ':' +
    pad(date.getSeconds()) +
    sign +
    offsetHours +
    ':' +
    offsetMinutes
  );
}

/**
 * @deprecated by msToDuration
 */
export function toDurationStr(durationMs: number) {
  return msToDuration(durationMs);
}

export function msToDuration(durationMs: number) {
  const ms = durationMs % 1000;
  const results = [ms, 'ms'];
  let remain = Math.floor(durationMs / 1000);
  if (remain === 0) {
    return results.join('');
  }
  const seconds = remain % 60;
  results.unshift(seconds, 's');
  remain = Math.floor(remain / 60);
  if (remain === 0) {
    return results.join('');
  }
  const minutes = remain % 60;
  results.unshift(minutes, 'm');
  remain = Math.floor(remain / 60);
  if (remain === 0) {
    return results.join('');
  }
  const hours = remain % 24;
  results.unshift(hours, 'h');
  remain = Math.floor(remain / 24);
  if (remain === 0) {
    return results.join('');
  }
  results.unshift(remain, 'd');
  return results.join('');
}

/**
 * Parses a duration string produced by {@link msToDuration} (and the same
 * `…d…h…m…s…ms` shape with omitted higher units). Sums all components.
 * An optional leading `+` or `-` applies to the whole sum (e.g. `-1h30m`).
 *
 * @throws If the string is empty or not a valid duration token sequence.
 */
export function durationToMs(str: string): number {
  let i = 0;
  let sign = 1;
  const len = str.length;
  if (len === 0) {
    throw new Error('durationToMs: empty string');
  }
  if (str[0] === '-') {
    sign = -1;
    i = 1;
  } else if (str[0] === '+') {
    i = 1;
  }
  if (i >= len) {
    throw new Error('durationToMs: expected duration after sign');
  }
  let total = 0;
  while (i < len) {
    const numMatch = /^(\d+)/.exec(str.slice(i));
    if (!numMatch) {
      throw new Error(`durationToMs: expected number at index ${i} in ${JSON.stringify(str)}`);
    }
    const n = parseInt(numMatch[1], 10);
    i += numMatch[1].length;
    if (i + 1 < len && str.slice(i, i + 2) === 'ms') {
      total += n;
      i += 2;
    } else if (i < len && str[i] === 'd') {
      total += n * 86400000;
      i += 1;
    } else if (i < len && str[i] === 'h') {
      total += n * 3600000;
      i += 1;
    } else if (i < len && str[i] === 'm') {
      total += n * 60000;
      i += 1;
    } else if (i < len && str[i] === 's') {
      total += n * 1000;
      i += 1;
    } else {
      throw new Error(`durationToMs: expected unit (ms|d|h|m|s) at index ${i} in ${JSON.stringify(str)}`);
    }
  }
  return sign * total;
}
