import {runFuncTestCases} from '../../service';
import {compressible, contentType, extension, lookup} from './index';

export async function testLookup() {
  await runFuncTestCases(lookup, [
    {params: ['html'], expected: 'text/html'},
    {params: ['.html'], expected: 'text/html'},
    {params: ['..html'], expected: 'text/html'},
  ]);
}

export async function testExtension() {
  await runFuncTestCases(extension, [
    {params: ['text/html; charset=utf-8'], expected: 'html'},
    {params: [' text/html; charset=utf-8'], expected: 'html'},
    {params: ['text/html'], expected: 'html'},
    {params: ['html'], expected: false},
  ]);
}

export async function testContentType() {
  await runFuncTestCases(contentType, [
    {params: ['html'], expected: 'text/html; charset=utf-8'},
    {params: ['text/html'], expected: 'text/html; charset=utf-8'},
    {params: ['.html'], expected: 'text/html; charset=utf-8'},
    {params: ['..html'], expected: 'text/html; charset=utf-8'},
    {params: ['text/html; charset=ascii'], expected: 'text/html; charset=ascii'},
    {params: ['.html; charset=ascii'], expected: false},
  ]);
}

export async function testCompressible() {
  await runFuncTestCases(compressible, [
    {params: ['text/html'], expected: true},
    {params: ['html'], expected: true},
    {params: ['jpeg'], expected: false},
  ]);
}
