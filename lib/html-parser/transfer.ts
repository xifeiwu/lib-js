import {fillAttrs, HTMLParser, empty} from './htmlparser';
import {AstAttr, AstAttrs, AstElement, AstFilter, AstText, AstType} from './types';

/**
 * 获取最外层的node结点
 * 0 whole
 * 1 tag start
 * 2 tag name
 * 3 innerHTML
 * 4 tag end
 */
const regExtractOuterNode =
  /(<(?<tag>[-A-Za-z0-9_]+)(?:(?:\s+[\w-]+(?:\s*=\s*(?:(?:"[^"]*")|(?:'[^']*')|[^>\s]+))?)*)\s*>)(.*)(<\/\k<tag>>)/;
/**
 * 获取html结点
 * 0 whole
 * 1 prefix
 * 2 html
 * 3 suffix
 */
export const regExtractNodeHTML =
  /(.*?)(<html(?:\s+[\w-]+(?:\s*=\s*(?:(?:"[^"]*")|(?:'[^']*')|[^>\s]+))?)*\s*>.*<\/html>)(.*?)/;

/**
 * As html body may contains some prefix tag, liek this
 * <!DOCTYPE html><html...>...</html>
 * this function will extract them first and then parse html tag.
 */
export function htmlBody2Ast(body: string) {
  const regResult = regExtractNodeHTML.exec(body);
  if (!regResult) {
    return;
  }
  const [, prefix, html, suffix] = regResult;
  const ast = html2ast(html) as AstElement;
  return {
    prefix,
    ast,
    suffix,
  };
}

/** 把最外层的节点转成ast，子节点转成文本 */
export function outterNode2ast(html: string) {
  const res = regExtractOuterNode.exec(formatHTML(html));
  if (!res) {
    return null;
  }
  const [, tagStart, , innerHTML, tagEnd] = res;
  const ast = html2ast(`${tagStart}${tagEnd}`);
  createTextlement(innerHTML, ast as AstElement);
  return ast;
}

export function html2ast(
  templte: string,
  options?: {
    /** 自定义的文本处理方式 */
    createTextlement?(text: string, parent?: AstElement): AstElement | AstText;
  }
): AstElement | null {
  let root: AstElement | null = null;
  let parent: AstElement | undefined;
  const parentStack: AstElement[] = [];

  HTMLParser(templte, {
    start(tag: string, attrs: Array<AstAttr>, unary: boolean) {
      if (false === unary && parent) {
        parentStack.push(parent);
      }

      const e = createASTElement(tag, attrs, parent);

      if (!root) {
        root = e;
      }

      if (false === unary) {
        parent = e;
      }
    },
    end(_tag?: string) {
      parent = parentStack.pop();
    },
    chars(text: string) {
      text = text.trim();
      if (text) {
        if (options && options.createTextlement) {
          options.createTextlement(text, parent);
        } else {
          createTextlement(text, parent);
        }
      }
    },
    comment(text: string) {
      createCommentlement(text, parent);
    },
  });

  return root;
}

function createASTElement(tag: string, attrs: Array<AstAttr>, parent?: AstElement): AstElement {
  const e: AstElement = {
    type: AstType.ELEMENT_NODE,
    tag,
    attrs: {},
    parent,
    children: [],
  };
  attrs.forEach(it => {
    const {name, value, str} = it;
    if (!e.attrs) {
      e.attrs = {};
    }
    e.attrs[name] = str;
    if (name === 'class') {
      e.attrs.classList = str.split(' ').filter(c => Boolean(c));
    }
  });

  if (parent) {
    parent.children.push(e);
  }

  return e;
}

function createTextlement(text: string, parent?: AstElement) {
  const e: AstText = {
    type: AstType.TEXT_NODE,
    text,
    parent,
  };
  if (parent) {
    parent.children.push(e);
  }
  return e;
}

function createCommentlement(text: string, parent?: AstElement): AstText {
  const e: AstText = {
    type: AstType.COMMENT_NODE,
    text,
    parent,
  };
  if (parent) {
    parent.children.push(e);
  }
  return e;
}

export function ast2html(ast: AstElement | AstText): string {
  const {type} = ast;
  if (3 === type) {
    return (ast as AstText).text;
  } else {
    const element = ast as AstElement;
    const {tag, attrs, children} = element;
    let attrsStr = '';
    if (attrs) {
      attrsStr = Object.entries(attrs)
        .map(([key, value]) => {
          // @ts-ignore
          return fillAttrs[key] ? key : `${key}="${value}"`;
        })
        .join(' ');
    }
    if (empty.hasOwnProperty(tag)) {
      return `<${tag}${attrsStr.length ? ' ' + attrsStr : ''}>`;
    }
    return `<${tag}${attrsStr.length ? ' ' + attrsStr : ''}>${
      children.length > 0 ? children.map(ast2html).join('') : ''
    }</${tag}>`;
  }
}

function isMatch(ast: AstElement, filter: AstFilter) {
  // const {tag, attrsMap: attrs} = ast;
  const {tag, id, classList, attrs} = filter;
  if (tag && tag !== ast.tag) {
    return false;
  }
  // if (!ast.attrs) {
  //   updateAttrs(ast);
  // }
  if (!ast.attrs) {
    return false;
  }
  if (id && id !== ast.attrs.id) {
    return false;
  }
  if (Array.isArray(classList) && Array.isArray(ast.attrs.classList)) {
    // @ts-ignore
    if (!classList.every(it => (ast.attrs.classList as string[]).indexOf(it) > -1)) {
      return false;
    }
  }
  if (attrs) {
    if (!Object.entries(attrs).every(([key]) => attrs[key] === (ast.attrs as AstAttrs)[key])) {
      return false;
    }
  }
  return true;
}

export function findAstAll(astElement: AstElement, filters: AstFilter[]) {
  const res: AstElement[] = [];
  const traverse = (ast: AstElement, filterIndex: number) => {
    if (filterIndex >= filters.length) {
      return;
    }
    const filter = filters[filterIndex];
    const matched = isMatch(ast, filter);
    if (matched && filterIndex === filters.length - 1) {
      return res.push(ast);
    }
    if (!Array.isArray(ast.children)) {
      return;
    }
    (ast.children.filter(it => it.type !== AstType.TEXT_NODE) as AstElement[]).map(it =>
      traverse(it, matched ? filterIndex + 1 : filterIndex)
    );
  };
  traverse(astElement, 0);
  return res;
}
export function findAst(astElement: AstElement, filters: AstFilter[]): AstElement | null {
  let res: AstElement | null = null;
  const traverse = (ast: AstElement, filterIndex: number) => {
    if (res) {
      return;
    }
    if (filterIndex >= filters.length) {
      return;
    }
    const filter = filters[filterIndex];
    const matched = isMatch(ast, filter);
    if (matched && filterIndex === filters.length - 1) {
      res = ast;
      return;
    }
    if (!Array.isArray(ast.children)) {
      return;
    }
    (ast.children.filter(it => it.type !== AstType.TEXT_NODE) as AstElement[]).map(it =>
      traverse(it, matched ? filterIndex + 1 : filterIndex)
    );
  };
  traverse(astElement, 0);
  return res;
}

/** 设置结点内容 */
export function getText(ast: AstElement) {
  if (!ast) {
    return '';
  }
  const {children} = ast;
  if (!Array.isArray(children)) {
    return '';
  }
  const child = children.find(it => it.type === AstType.TEXT_NODE);
  if (!child) {
    return '';
  }
  return (child as AstText).text;
}
export function setText(ast: AstElement, text: string) {
  if (!ast) {
    return;
  }
  const {children} = ast;
  if (!Array.isArray(children)) {
    return;
  }
  const child = children.find(it => it.type === AstType.TEXT_NODE);
  if (!child) {
    return;
  }
  (child as AstText).text = text;
}

/** 属性相关 */
// export function getAttrs(
//   ast: ASTElement,
//   attrs: string[]
// ) {
//   if (!ast) {
//     return;
//   }
//   if (!ast.attrsMap) {
//     ast.attrsMap = {};
//   }
//   const {attrsMap} = ast;
//   return attrsMap[attr];
// }
export function getAttr(ast: AstElement, name: string): string {
  if (!ast) {
    return '';
  }
  const {attrs = {}} = ast;
  return attrs[name];
}
export function setAttrs(
  ast: AstElement,
  newAttrs: {
    [key: string]: string;
  }
) {
  if (!ast) {
    return;
  }
  if (!ast.attrs) {
    ast.attrs = {};
  }
  const {attrs} = ast;
  Object.entries(newAttrs).forEach(([key, value]) => {
    attrs[key] = value;
  });
}

export function formatHTML(str: string) {
  // .replace(/ +/g, ' ').replace(/ +</g, '<');
  return str.trim().replace(/\n/g, ' ');
}

// export function updateAttrs(ast: AstElement) {
//   /** 去掉包裹字符串的'" */
//   const regCheckStr = / *(?<quote>['"])(.*)\k<quote> */;
//   if (!ast.attrs) {
//     ast.attrs = {};
//   }
//   const {attrsMap, attrs} = ast;
//   Object.entries(attrsMap).forEach(([key, value]) => {
//     const withQuote = regCheckStr.exec(value);
//     if (withQuote) {
//       attrs[key] = withQuote[2];
//     } else {
//       attrs[key] = value;
//     }
//   });
//   return ast;
// }
/** 合并attrs */
export function mergeAttrs(target: AstElement, origin: AstElement) {
  const {attrs} = origin;
  if (!attrs) {
    return target;
  }
  if (target.attrs === undefined) {
    target.attrs = {};
  }
  Object.entries(attrs).forEach(([key, value]) => {
    // @ts-ignore
    target.attrs[key] = value;
  });
  // updateAttrs(target);
  return target;
}

/** 复制节点 */
export function cloneAst<T extends AstElement | AstText>(astItem: T, parentItem?: AstElement): T {
  const closeText = (ast: AstText, parent?: AstElement) => {
    const result: AstText = {
      type: AstType.TEXT_NODE,
      text: '',
      parent,
      // 注释是一种特殊的文本节点
      // isComment: false,
    };
    result.text = ast.text;
    // result.isComment = ast.isComment;
    return result;
  };
  const closeElement = (ast: AstElement, parent?: AstElement) => {
    const result: AstElement = {
      type: 1,
      tag: 'div',
      attrs: {},
      children: [],
      parent,
    };
    result.type = ast.type;
    result.tag = ast.tag;
    result.attrs = JSON.parse(JSON.stringify(ast.attrs));
    // updateAttrs(result);
    return result;
  };
  const traverse = (ast: T, parent?: AstElement): T => {
    let result!: AstElement | AstText;
    if (ast.type === AstType.TEXT_NODE) {
      result = closeText(ast as AstText, parent);
    } else {
      result = closeElement(ast as AstElement, parent);
      result.children = (ast as AstElement).children.map(it => traverse(it as T, result as AstElement));
    }
    return result as T;
  };
  return traverse(astItem, parentItem);
}

/** 遍历Ast */
export function traverseAst(ast: AstElement | AstText, cb: (ast: AstElement | AstText) => void) {
  cb(ast);
  const {children} = ast as AstElement;
  if (!Array.isArray(children)) {
    return;
  }
  (ast as AstElement).children.forEach(it => {
    traverseAst(it as AstElement, cb);
  });
}
