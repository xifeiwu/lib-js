import {getDateWithFormat} from './date';
import {runFuncTestCases} from './service';

export function testGetDateWithFormat() {
  runFuncTestCases(
    getDateWithFormat,
    [
      {
        params: ['yyyy-MM-ddThh:mm:ss'],
        expected: '2025-10-22T11:14:45',
      },
      {
        params: ['yyyy-MM-ddThh:mm:ssz'],
        expected: '2025-10-22T11:14:45+08:00',
      },
    ],
    {dryRun: true}
  );
}
