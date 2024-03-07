import assert from 'assert';
import {cookieRewrite} from './cookie';

export function testCookieRewrite() {
  const value = 'H_PS_PSSID=40206; path=/; expires=Fri, 07-Mar-25 05:44:29 GMT; domain=.baidu.com';
  {
    const newValue = cookieRewrite(value, 'domain', '127.0.0.1');
    assert.equal(newValue, value.replace('.baidu.com', '127.0.0.1'));
  }
  {
    const newValue = cookieRewrite(value, 'domain', {'.baidu.com': '127.0.0.1'});
    assert.equal(newValue, value.replace('.baidu.com', '127.0.0.1'));
  }
  {
    const newValue = cookieRewrite(value, 'domain', {'*.baidu.com': '127.0.0.1'});
    assert.equal(newValue, value);
  }
}
