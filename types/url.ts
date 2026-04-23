// interface IUrl {
//   protocol: string; // => "http:"
//   host: string; // => "example.com:3000"
//   hostname: string; // => "example.com"
//   port: string; // => "3000"
//   pathname: string; // => "/pathname/"
//   hash: string; // => "#hash"
//   search: string; // => "?search=test"
//   query: {
//     [key: string]: string | string[];
//   }; // => {search: test}
//   origin: string; // => "http://example.com:3000"
// }

export type {UrlProps, UrlQuery} from '../../../types/common/http/fetch';
import type {UrlProps} from '../../../types/common/http/fetch';

/**
 * Only include props of url: origin, pathname, hash, query
 */
export type NormalizedUrlProps = Omit<UrlProps, 'href' | 'pathnameParams'>;

export type UrlFormat = string | URL | UrlProps;
