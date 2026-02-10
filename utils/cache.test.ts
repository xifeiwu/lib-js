import {assert} from '../service';
import {useCachedData} from './cache';

const maxAge = 3000;
const {getOrFetch} = useCachedData({maxAge}, async () => {
  await new Promise(res => setTimeout(res, 1000));
  return Date.now();
});

export async function runUseCachedData() {
  // all the data in results array are from the same fetch
  const results = await Promise.all(new Array(10).fill(getOrFetch).map(it => it()));
  const v1 = await getOrFetch();
  await new Promise(res => setTimeout(res, maxAge + 1000));
  const v2 = await getOrFetch();
  console.log({}, results, v1, v2);
  assert(results.every(it => it === v1));
  assert.notEqual(v1, v2);
}
