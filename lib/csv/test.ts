import {parse, serialize} from './index.js';

const lines = `field_name,field_name,field_name
aaa,bbb,ccc
zzz,yyy,xxx
"aaa","b
bb","ccc"
zz"z,yyy,xxx
`;

const parsed = parse(lines, {
  newline: /\r?\n/,
  colCnt: 3
});
const serialized = serialize(parsed);
console.log(parsed);
console.log(serialized);
const parsed2 = parse(serialized, {
  newline: /\r?\n/,
  colCnt: 3
});
console.log(parsed2);
