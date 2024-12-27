const util = require('util');
import {html2ast, ast2html, outterNode2ast, cloneAst, regExtractNodeHTML, findAst} from './html2ast';
import {AstElement, AstText} from './types';
// console.log('html2ast');
// console.log(html2ast);
const htmlTemplate = `<div id="yddContainer" align=left style="padding:0px 0px 0px 0px;" disabled>
<div>perfect</div>
<div id="yddTop" class="ydd-sp">
<div id="yddTopBorderlr">
<a href="http://dict.youdao.com/search?q=isShowNav&keyfrom=chrome.extension" title="查看完整释义" class="ydd-sp ydd-icon" style="padding:0px 0px 0px 0px;padding-top:17px;" target=_blank></a>
<a href="http://dict.youdao.com/search?q=isShowNav&keyfrom=chrome.extension" target=_blank title="查看完整释义" id="yddKeyTitle">isShowNav</a>
&nbsp;
<span style="font-weight:normal;font-size:10px;"></span>
<span style="float:right;font-weight:normal;font-size:10px">
<a href="http://www.youdao.com/search?q=isShowNav&ue=utf8&keyfrom=chrome.extension" target=_blank>详细</a>
</span><a id="test">
<span class="ydd-sp ydd-close">X</span>
</a>
</div>
</div>
<div id="yddMiddle">&nbsp;&nbsp;没有英汉互译结果<br/>&nbsp;&nbsp;<a href="http://www.youdao.com/search?q=isShowNav&ue=utf8&keyfrom=chrome.extension" target=_blank>请尝试网页搜索</a>
</div>
</div>`;
export function testCreateTextlement() {
  const astRoot = html2ast(htmlTemplate, {
    createTextlement(text: string, parent?: AstElement) {
      const WORD_REG = new RegExp(
        [
          // english
          '([a-zA-Z]{2,})',
          // escapedHtml
          '(&(?:nbsp|quot|amp|#39|lt|gt);)',
        ].join('|'),
        'ig'
      );
      function splitWord(str: string): Array<{
        word: string;
        type?: 'english' | 'escapedHtml';
      }> {
        const result: Array<{
          word: string;
          type?: 'english' | 'escapedHtml';
        }> = [];
        let index = 0;
        let res = WORD_REG.exec(str);
        while (res !== null) {
          const m = res[0];
          const offset = res.index;
          const word = str.slice(index, offset);
          index = offset + m.length;
          result.push({
            word,
          });
          result.push({
            word: m,
            type: res[1] ? 'english' : res[2] ? 'escapedHtml' : undefined,
          });
          res = WORD_REG.exec(str);
        }
        if (index !== str.length) {
          const word = str.slice(index);
          result.push({
            word,
          });
        }
        return result;
      }
      const words = splitWord(text.trim());
      let ast: AstElement | AstText = {
        type: 3,
        text,
        parent,
      };
      if (words && words.some(w => w.type === 'english')) {
        ast = {
          type: 1,
          tag: 'span',
          parent,
          attrsMap: {},
          children: words.map(w => {
            return w.type === 'english'
              ? ({
                  type: 1,
                  tag: 'span',
                  attrsMap: {
                    class: `"this.uid"`,
                  },
                  parent: ast,
                  children: [
                    {
                      type: 3,
                      text: w.word,
                      // parent
                    } as AstText,
                  ],
                } as AstElement)
              : ({
                  type: 3,
                  text: w.word,
                } as AstText);
          }),
        } as AstElement;
      }
      if (parent) {
        parent.children.push(ast);
      }
      return ast;
    },
  });
  console.log(astRoot);
  if (astRoot) {
    console.log(ast2html(astRoot));
  }
}

export function testOutterTag2ast() {
  outterNode2ast(htmlTemplate);
}

export function testCloneAst() {
  const ast = html2ast(htmlTemplate) as AstElement;
  const ast2 = cloneAst(ast);
  console.log(ast2);
  console.log(ast2html(ast2));
}
// testCreateTextlement();
// testOutterTag2ast();
// testCloneAst();

export function testFindAst() {
  const content =
    '<!DOCTYPE html><html lang=zh-CN><head><meta charset=utf-8><title>靓号商城-完美邮箱-新一代中国个人免费邮箱 www.88.com</title><link rel="shortcut icon" href=data:image/png;base64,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><meta http-equiv=X-UA-Compatible content="IE=edge"><meta name=viewport content="width=device-width,initial-scale=1,maximum-scale=1,minimum-scale=1,user-scalable=no"><meta name=keywords content=吉利的邮箱帐号,邮箱靓号,靓号商城,好名字的邮箱,8888@88.com,尊贵靓号,邮件,邮箱,电子邮件,电子邮箱,完美邮箱,88邮箱,商务邮箱,免费邮箱,完美世界,更正式的邮箱,个人邮箱><meta name=description content="完美邮箱 (www.88.com）是一款专注沟通的办公邮箱，致力于打造新一代中国个人免费邮箱。 www.88.com 是中国人都喜欢的吉祥域名，靓号商城提供包括8888@88.com在内的超级靓号，热门英文名，百家姓，私人定制等尊贵靓号，供您挑选。注册美好寓意的尊贵靓号，一次付费终身享用，是陪伴您一生的财富、幸运、美好。"><link href=/css/store.bc94c2da.css rel=stylesheet></head><body><noscript><strong>请启用JavaScript以使用完美邮箱</strong></noscript><div data-meta="" id=app></div><script src=/js/store.1d6bce7e.js></script></body></html>';
  const regResult = regExtractNodeHTML.exec(content);
  if (!regResult) {
    return;
  }
  const [, prefix, html, suffix] = regResult;
  const ast2 = html2ast(html) as AstElement;
  const ast = cloneAst(ast2) as AstElement;
  console.log(
    util.inspect(ast2, {
      depth: null,
      colors: true,
    })
  );
  console.log(
    util.inspect(ast, {
      depth: null,
      colors: true,
    })
  );

  const astTitle = findAst(ast, [
    {
      tag: 'head',
    },
    {
      tag: 'title',
    },
  ]);
  const astMetaKeywords = findAst(ast, [
    {
      tag: 'head',
    },
    {
      tag: 'meta',
      attrs: {
        name: 'keywords',
      },
    },
  ]);
  const astMetaDescription = findAst(ast, [
    {
      tag: 'head',
    },
    {
      tag: 'meta',
      attrs: {
        name: 'description',
      },
    },
  ]);
  const astAppDiv = findAst(ast, [
    {
      tag: 'body',
    },
    {
      tag: 'div',
      id: 'app',
    },
  ]);
  console.log(prefix, suffix);
  console.log(astTitle, astMetaKeywords, astMetaDescription, astAppDiv);
}
// testFindAst();

/**
 * 异常解析：标签名，使用了大写字母，导致开始标签与结束标签没有匹配
 * 修改：parseEndTag中统一使用小写字母的标签比较，tagName.toLowerCase()
 */
export function parseExp1() {
  const html = `
  <p style="margin:0;">
  <A data-auto-link=1 href="mailto:您正在申请登录jiang001@yxd.wanmei.net">您正在申请登录jiang001@yxd.wanmei.net</A>，请在有效期内输入下方验证码进行登录。
  </p>`;
  const ast2 = html2ast(html) as AstElement;
  console.log('ast2');
  console.log(
    util.inspect(ast2, {
      depth: null,
      colors: true,
    })
  );
}
// parseExp1();

/**
 * 异常解析：内联元素包裹块元素，htmlparser默认文档不会有内联元素包裹块元素的情况，解析到块元素，会关闭内联元素标签
 * 修改：stack.last() !== 'a'
 */
export function parseExp2() {
  const html = `<div>
  <a href="https://getfiddler.com/redirect?code=551454&amp;username=quanquan88&amp;clientId=34vrraouuamaupd21r16tsb6aq&amp;region=us-east-1&amp;email=quanquan@88.com&amp;isJam=false&amp;env=prod" target="_blank" style="text-decoration:none;color:#fff;" class="">
    <div style="cursor:pointer;margin-top: 20px;padding:14px;background: #27C106 0% 0% no-repeat padding-box;font-size:18px;width: 208px;display:flex;align-items:center;color:white;" class="">Activate Account&nbsp;&nbsp;&nbsp;
    <div style="width: 16px;display: inline-block;vertical-align: middle;" class="">
    <img style="max-width: 16px;transform: translateY(10%);" src="https://assets-for-fiddler.s3.amazonaws.com/assets/arrow+2.png" alt="right arrow" class="">
    </div>
    </div>
  </a>
</div></div>`;
  const ast2 = html2ast(html) as AstElement;
  console.log('ast2');
  console.log(
    util.inspect(ast2, {
      depth: null,
      colors: true,
    })
  );
}
// parseExp2();
