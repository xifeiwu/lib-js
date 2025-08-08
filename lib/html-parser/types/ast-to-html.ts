import {AstAttrs, AstItem} from './base';

export interface AstAOptions {
  href?: string;
  text?: string;
  attrs?: AstAttrs;
}

export interface CreateAstElementNodeOptions {
  tag: string;
  attrs?: AstAttrs;
  children?: AstItem[];
}
export interface HtmlTemplateOptions {
  title?: string;
  favicon?: string;
  body?: string;
}
