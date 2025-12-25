import {camel2hyphen} from '../../../transform';
import {
  AOptions,
  AstElement,
  AstType,
  CreateAstElementNodeOptions,
  HtmlTemplateOptions,
  SpanOptions,
} from '../types';

function stringifyStyle(style: Partial<CSSStyleDeclaration>) {
  style = style ?? {};
  if (Object.keys(style).length === 0) {
    return undefined;
  }
  const props = {};
  for (const [key, value] of Object.entries(style)) {
    props[camel2hyphen(key)] = value;
  }
  const result = Object.entries(props)
    .map(([key, value]) => {
      return key + ': ' + value;
    })
    .join('; ');
  return result;
}

export function createA(config: AOptions, parent?: AstElement) {
  const {href = '', attrs = {}} = config;
  const text = config.text ?? href ?? '';
  const ast: AstElement = {
    type: AstType.ELEMENT_NODE,
    tag: 'a',
    attrs: {
      href,
      ...attrs,
    },
    children: [
      {
        type: AstType.TEXT_NODE,
        text,
        // parent,
      },
    ],
  };
  return ast;
}

export function createSpan(config: SpanOptions) {
  const {text, style, attrs = {}} = config;
  const styleStr = stringifyStyle(style);
  if (styleStr) {
    attrs.style = styleStr;
  }
  const ast: AstElement = {
    type: AstType.ELEMENT_NODE,
    tag: 'span',
    attrs,
    children: [
      {
        type: AstType.TEXT_NODE,
        text,
      },
    ],
  };
  return ast;
}

function createAstElement(config: CreateAstElementNodeOptions) {
  const {tag, attrs = {}, children = []} = config;
  const ast: AstElement = {
    type: AstType.ELEMENT_NODE,
    tag,
    attrs: {
      ...attrs,
    },
    children,
  };
  return ast;
}
export function createLi(options?: Omit<CreateAstElementNodeOptions, 'tag'>) {
  return createAstElement({tag: 'li', ...(options ?? {})});
}
export function createUl(options?: Omit<CreateAstElementNodeOptions, 'tag'>) {
  return createAstElement({tag: 'ul', ...(options ?? {})});
}

export function toHtmlUsingTemplate(props?: HtmlTemplateOptions) {
  const {favicon = '', title = '', body = ''} = props ?? {};
  return `<html>
  <head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <meta name="viewport" content="initial-scale=1, width=device-width, maximum-scale=1, user-scalable=no" />
    ${favicon ? `<link rel="stylesheet" href="${favicon}">` : ''}
    <title>${title}</title>
    <script>
    window.addEventListener('load', function() {
    });
    </script>
    <style>
    </style>
  </head>
  <body>
    ${body}
  </body>
</html>`;
}
