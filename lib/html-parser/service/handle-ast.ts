import {AstAttrs, AstElement, AstItem, AstText, AstType} from '../types';

export function createASTElement(
  tag: string,
  attrs: AstAttrs,
  options?: {parent?: AstElement; children?: Array<AstItem>}
): AstElement {
  const {parent, children} = options ?? {};
  const ast: AstElement = {
    type: AstType.ELEMENT_NODE,
    tag,
    attrs,
    parent,
    children: children ?? [],
  };
  if (attrs?.name === 'class') {
    ast.classList = attrs.str.split(' ').filter(c => Boolean(c));
  }
  parent?.children?.push(ast);
  return ast;
}

export function createCommentlement(text: string, parent?: AstElement): AstText {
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

export function createTextlement(text: string, parent?: AstElement) {
  const e: AstText = {
    type: AstType.TEXT_NODE,
    text,
    parent,
  };
  parent?.children?.push(e);
  return e;
}

/** handle text */
export function getText(ast: AstItem) {
  if (!ast) {
    return '';
  }
  if (ast.type === AstType.TEXT_NODE) {
    return (ast as AstText).text;
  }
  const {children} = ast as AstElement;
  if (!Array.isArray(children)) {
    return '';
  }
  const textList = children.map(getText);
  return textList.join('');
}

export function setText(ast: AstItem, text: string) {
  if (!ast) {
    return;
  }
  if (ast.type === AstType.TEXT_NODE) {
    (ast as AstText).text = text;
  }
  if (!Array.isArray((ast as AstElement).children)) {
    (ast as AstElement).children = [createTextlement(text, ast as AstElement)];
  } else {
    const child = (ast as AstElement).children.find(it => it.type === AstType.TEXT_NODE);
    if (!child) {
      return;
    }
    (child as AstText).text = text;
  }
}

/** Handle attributes */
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
