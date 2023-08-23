import axios, {AxiosRequestConfig, AxiosResponse, Method, AxiosInstance, AxiosDefaults} from 'axios';
import {toUrl} from './url';

/** ajax请求相关参数 */
export interface IRequestConfig<T = any> extends AxiosRequestConfig<T> {
  /**
   * variable in path, support the format:
   * '/v1.0/{groupId}/memeber/{useId}'
   * or
   * '/v1.0/:groupId/memeber/:useId'
   */
  urlParams?: {
    [key: string]: string;
  };
  query?: {
    [key: string]: string[] | string | number | boolean | undefined;
  };
  /**
   * show error message by antd.message or not
   * default is false, as it is better not show error message than show an unexpected message to user.
   */
  // showErrorMessage?: boolean;
  handleError?: (error) => void;
}

/**
 * generate custom axios request
 */
export function axiosRequestFactory(defaultConfig: IRequestConfig = {}) {
  const instance = axios.create(defaultConfig);
  return async function request<T>(requestConfig: IRequestConfig) {
    const {url, urlParams, query, handleError} = requestConfig;
    requestConfig.url = toUrl({
      path: url,
      params: urlParams,
      query,
    });
    if (urlParams) {
      delete requestConfig.urlParams;
    }
    try {
      return await instance.request<T>(requestConfig);
    } catch (err) {
      if (handleError) {
        handleError(err);
      } else {
        throw err;
      }
    }
  };
}

export interface IPath {
  url: string;
  query?: {[key: string]: string | string[] | boolean | number | undefined};
  urlParams?: {
    [key: string]: string;
  };
}
export function interceptor4Path<Config extends IPath>(config: Config) {
  const {url, urlParams, query} = config;
  const newUrl = toUrl({
    path: url,
    params: urlParams,
    query,
  });
  config.url = newUrl;
  if (urlParams) {
    delete config.urlParams;
  }
  return config;
}

export function axiosFactory2(defaults: IRequestConfig = {}, config?: {}) {
  const request = axiosRequestFactory(defaults);
  return async function (key: string, requestConfig?: IRequestConfig): Promise<AxiosResponse> {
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
