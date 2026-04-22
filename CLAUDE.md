# Architecture

- `index.ts` : re-exports top-level modules (`constant/`, `service/`, `url/`, `dom.ts`, `cookie.ts`, `axios-wrapper.ts`, `transform/`, `utils/`, `types/common`)
- `lib/`: complex feature libraries (e.g. humanize, html-parser, mime, csv, pickle). `index.ts` must NOT re-export content from `lib/` — consumers import from `lib/` directly to minimize compile scope
- `service/`: core utilities (deep merge/clone/equal, assertions, test helpers)
- `url/`: URL parsing, transformation, comparison
- `external.ts`: re-exports third-party dependencies

# Unit Tests

Test files live next to the source they test, named `<module>.test.ts` (e.g. `service/deep.test.ts` tests `service/deep.ts`). Each exported `async function test*()` is one runnable test.

Use `runFuncTestCases` from `service` to structure test cases:

```ts
import {runFuncTestCases} from '../../service';
import {myFunc} from './index';

export async function testMyFunc() {
  await runFuncTestCases(myFunc, [
    {params: ['input'], expected: 'output'},
    {params: ['other'], expected: (r: string) => r.startsWith('ok')},
    {params: ['debug'], expected: '', dryRun: true},
  ]);
}
```

- `params`: argument tuple passed to the function
- `expected`: exact value (compared via `assert.deepEqual`) or a predicate function returning boolean
- `dryRun`: logs the result instead of asserting
- `description`: optional `string[]` logged before running the case
- `ignore`: skip the case

Split test files by source module — one test file per source file, not one giant file per directory.

Run a single test with: `runTsExport <path> <functionName>`
