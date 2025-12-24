import {AstAOptions, AstElement, AstType, CreateAstElementNodeOptions, HtmlTemplateOptions} from '../types';

export function createA(config: AstAOptions, parent?: AstElement) {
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
        parent,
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
