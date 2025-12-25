import {ast2html} from '../transfer';
import {AOptions, AstElement, HtmlTemplateOptions} from '../types';
import {createA, createLi, createSpan, createUl, toHtmlUsingTemplate} from './service';

export function listAUsingUl(config: {infoList: AOptions[]; htmlTemplate?: HtmlTemplateOptions}) {
  const {infoList = [], htmlTemplate} = config;
  const body = createUl({
    children: infoList
      .map(it => {
        const {desc} = it;
        const results: AstElement[] = [createA(it)];
        if (desc) {
          results.push(
            createSpan({
              text: ' (' + desc + ')',
              style: {
                color: 'gray',
              },
            })
          );
        }
        return results;
      })
      .map(it =>
        createLi({
          children: it,
        })
      ),
  });
  const bodyText = ast2html(body);
  return toHtmlUsingTemplate({
    ...(htmlTemplate ?? {}),
    body: (htmlTemplate?.body ?? '') + bodyText,
  });
}
