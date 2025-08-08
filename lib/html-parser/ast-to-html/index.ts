import {ast2html} from '../transfer';
import {AstAOptions, HtmlTemplateOptions} from '../types';
import {createA, createLi, createUl, toHtmlUsingTemplate} from './service';

export function listAUsingUl(config: {infoList: AstAOptions[]; htmlTemplate?: HtmlTemplateOptions}) {
  const {infoList = [], htmlTemplate} = config;
  const body = createUl({
    children: infoList
      .map(it => createA(it))
      .map(it =>
        createLi({
          children: [it],
        })
      ),
  });
  const bodyText = ast2html(body);
  return toHtmlUsingTemplate({
    ...(htmlTemplate ?? {}),
    body: (htmlTemplate?.body ?? '') + bodyText,
  });
}
