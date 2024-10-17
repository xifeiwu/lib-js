import assert from 'assert';
import {pickleParse, pickleDumps} from '../index';

// const str = "(dp1\nI199\nS'first section'\np2\ns.";

// [{199: 'first section'}, [1,2]]
// const str = `(lp1\n(dp2\nI199\nS'first section'\np3\nsa(lp4\nI1\naI2\naa.`
// const str = `gAJ9cQEoVQlyZWFkX29ubHmJVQ1fb2t0YV91c2VyX2lkigMb5hJVEWRhdGFfYWNjZXNzX2xpbWl0igKQAVUNX2F1dGhfdXNlcl9pZIoDG+YSVQVub3Rlc11xAih9cQMoVQR0ZXh0WCEAAABWaWV3aW5nIFB1bHNlIEFjY291bnQ6IGMzLmRyeXJ1bi5VBHR5cGVVB3N1Y2Nlc3NVB3RpbWVvdXRNWBt1fXEEKFUEdGV4dFghAAAAVmlld2luZyBQdWxzZSBBY2NvdW50OiBjMy5OTFppZXQuVQR0eXBlVQdzdWNjZXNzVQd0aW1lb3V0TVgbdWVVDGlzX2ZlZGVyYXRlZIhVCXR6X29mZnNldEsBVQRjc3JmVSA1YWY2NjBlZGM4ZjY5M2QzMzU4MjMzYmZiOGZhM2M0Y3EFVQRsZGFwfXEGVQh1c2VybmFtZXEHWBAAAAB4Znd1QGNvbnZpdmEuY29tcQhzVQ10b3RhbF9hbGVydHM0SwBVC2N1c3RvbWVyX2lkigTFB9Z0VQthbm5vdGF0aW9uc0sBVQ1jdXN0b21lcl9uYW1lWAkAAABjMy5OTFppZXR1Lg==`;
// const buf = Buffer.from(str, 'base64');
// console.log(`buf.toString()`)
// console.log(buf.toString())

// const str = "(dp1\nS'ldap'\np2\n(lp3\nS'username'\np4\naS'xfwu@conviva.com'\np5\nasS'notes'\np6\n(lp7\n(dp8\nS'text'\np9\nS'Viewing Pulse Account: c3.dryrun.'\np10\nsS'timeout'\np11\nI7000\nsa(dp12\ng9\nS'Viewing Pulse Account: c3.NLZiet.'\np13\nsg11\nI7000\nsasS'_okta_user_id'\np14\nI1238555\nsS'csrf'\np15\nS'5af660edc8f693d3358233bfb8fa3c4c'\np16\nsS'customer_name'\np17\nS'c3.NLZiet'\np18\ns.";
// const str = "(dS'ldap'\n(lS'username'\naS'xfwu@conviva.com'\nasS'notes'\n(l(dS'text'\nS'Viewing Pulse Account: c3.dryrun.'\nsS'timeout'\nI7000\nsa(dg9\nS'Viewing Pulse Account: c3.NLZiet.'\nsg11\nI7000\nsasS'_okta_user_id'\nI1238555\nsS'csrf'\nS'5af660edc8f693d3358233bfb8fa3c4c'\nsS'customer_name'\nS'c3.NLZiet'\ns.";
// const buf = Buffer.from(str);

const str = `(dp0\nS'_okta_user_id'\np1\nF1238555\nsS'customer_name'\np2\nS'c3.NLZiet'\np3\nsS'notes'\np4\n(lp5\n(dp6\nS'text'\np7\nS'Viewing Pulse Account: c3.dryrun.'\np8\nsS'timeout'\np9\nF7000\nsa(dp10\ng7\nS'Viewing Pulse Account: c3.NLZiet.'\np11\nsg9\nF7000\nsasS'csrf'\np12\nS'5af660edc8f693d3358233bfb8fa3c4c'\np13\nsS'ldap'\np14\n(lp15\nS'username'\np16\naS'xfwu@conviva.com'\np17\nas.`;
const buf = Buffer.from(str);

export function testDumpAndLoad() {
  const obj = {
    _okta_user_id: 1238555,
    customer_name: 'c3.NLZiet',
    notes: [
      {
        text: 'Viewing Pulse Account: c3.dryrun.',
        timeout: 7000,
      },
      {
        text: 'Viewing Pulse Account: c3.NLZiet.',
        timeout: 7000,
      },
    ],
    csrf: '5af660edc8f693d3358233bfb8fa3c4c',
    ldap: ['username', 'xfwu@conviva.com'],
    ok: false,
  };
  // console.log(JSON.stringify(d));
  const serialized = pickleDumps(obj);
  console.log(serialized);
  const parsed = pickleParse(Buffer.from(serialized));
  console.log(parsed);
  assert.deepEqual(obj, parsed);
}

export function testLoad() {
  // const s = '(lp1\nI655644\naI01\na.';
  const res = pickleParse(buf);
  // const res = pickle.loads(buf.toString());
  console.log(res);
}

export function testDump() {
  const d = {
    _okta_user_id: 1238555,
    customer_name: 'c3.NLZiet',
    notes: [
      {
        text: 'Viewing Pulse Account: c3.dryrun.',
        timeout: 7000,
      },
      {
        text: 'Viewing Pulse Account: c3.NLZiet.',
        timeout: 7000,
      },
    ],
    csrf: '5af660edc8f693d3358233bfb8fa3c4c',
    ldap: ['username', 'xfwu@conviva.com'],
  };
  console.log(JSON.stringify(d));
  // console.log(pickle.dumps(d));
}
