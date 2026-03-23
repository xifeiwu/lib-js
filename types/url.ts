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

type SimpleType = string | number | boolean;
export type UrlQuery = {[key: string]: SimpleType | Array<SimpleType>};
/**
 * @deprecated by definition in @types/common/http/url.ts
 * All independent parts of url in format of JSON.
 * The advantage of this type is each part of url described seperately and easy for handling and compare.
 */
export interface UrlProps extends Partial<Pick<URL, 'href' | 'pathname' | 'hash'>> {
  /**
   * url is totally different from other properties which belongs to URL standard.
   * It stands for  href or pathname + query + hash in axios.
   * url will be used first than other properties
   */
  url?: string;
  /** Not use URL['origin'] as it is readonly */
  origin?: string;
  query?: UrlQuery;
  /**
   * variable in path, support the format:
   * '/v1.0/{groupId}/memeber/{useId}'
   * or
   * '/v1.0/:groupId/memeber/:useId'
   */
  pathnameParams?: {
    [key: string]: any;
  };
}

/**
 * Only include props of url: origin, pathname, hash, query
 */
export type NormalizedUrlProps = Omit<UrlProps, 'href' | 'url' | 'pathnameParams'>;

export type UrlFormat = string | URL | UrlProps;
