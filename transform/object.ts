export function omitNullable<T extends Record<string, any>>(obj?: T): T | undefined {
  if (!obj) {
    return obj;
  }
  return Object.entries(obj).reduce<Record<string, any>>((sum, [key, value]) => {
    if (value !== null && value !== undefined) {
      sum[key] = value;
    }
    return sum;
  }, {}) as T;
}
