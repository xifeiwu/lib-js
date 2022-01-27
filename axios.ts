import Axios, {AxiosRequestConfig, AxiosResponse, Method, AxiosInstance, AxiosDefaults} from 'axios';

/** ajax请求相关参数 */
export interface IRequestConfig extends AxiosRequestConfig {
  /**
   * variable in path, support the format:
   * '/v1.0/{groupId}/memeber/{useId}'
   * or
   * '/v1.0/:groupId/memeber/:useId'
   */
  urlParams?: {
    [key: string]: string;
  };
}

/**
 * generate custom axios request
 */
export function axiosFactory(
  defaults: AxiosRequestConfig = {},
  config?: {
    /** add prefix for url */
    urlPrefix?: string;
  }
) {
  const axios = Axios.create(defaults);
  const {urlPrefix = ''} = config ? config : {};
  return async function request(config: IRequestConfig) {
    const {urlParams} = config;
    let {url} = config;
    if (urlParams !== undefined && url !== undefined) {
      const reg = new RegExp('/{([^}]*)}|/:([^/]*)', 'g');
      const replacer = (match: string, p1: string, p2: string) => {
        const p = p1 ? p1 : p2 ? p2 : '';
        if (!urlParams.hasOwnProperty(p)) {
          return match;
        }
        const v = urlParams[p as keyof typeof config];
        return `/${v}`;
      };
      url = url.replace(reg, replacer);
      delete config.urlParams;
    }
    config.url = `${urlPrefix}${url}`;
    return await axios.request(config);
  };
}

export function axiosFactory2(
  defaults: AxiosRequestConfig = {},
  config?: {
    /** add prefix for url */
    urlPrefix?: string;
  }
) {
  const request = axiosFactory(defaults, config);
  return async function axiosRequest(key: string, requestConfig?: IRequestConfig): Promise<AxiosResponse> {
    const [method, pathname] = String(key).split(' ');
    const {params, headers} = (requestConfig ? requestConfig : {}) as IRequestConfig;

    return await request({
      ...(requestConfig ? requestConfig : {}),
      method: method as Method,
      url: pathname,
      params,
      headers,
    });
  };
}
