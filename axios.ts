import Axios, {AxiosRequestConfig, AxiosResponse, Method, AxiosInstance, AxiosDefaults} from 'axios';

/** ajax请求相关参数 */
export interface IRequestConfig extends AxiosRequestConfig {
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
      Object.entries(urlParams).forEach(([k, v]) => {
        url = (url as string).replace(`:${k}`, encodeURIComponent(v));
      });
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
  console.log('defaults, config');
  console.log(defaults, config);
  const request = axiosFactory(defaults, config);
  return async function axiosRequest(key: string, requestConfig: IRequestConfig): Promise<AxiosResponse> {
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
