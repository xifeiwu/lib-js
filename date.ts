// import {getPlatformInfo} from './runtime';
import {isString, isNumber} from './service';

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
 * @deprecated by getDtStrInFormat for more better function expression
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
