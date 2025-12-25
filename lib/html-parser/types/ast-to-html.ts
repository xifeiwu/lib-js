import {AstAttrs, AstItem} from './base';

interface CommonOptions {
  style?: Partial<CSSStyleDeclaration>;
}

export interface AOptions extends CommonOptions {
  href?: string;
  text?: string;
  attrs?: AstAttrs;
  /** describe the usage of href */
  desc?: string;
}
/**
 * @deprecated by AOptions
 */
export type AstAOptions = AOptions;
export interface SpanOptions extends CommonOptions {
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
