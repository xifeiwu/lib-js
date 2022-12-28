import axios, {AxiosRequestConfig, AxiosResponse, Method, AxiosInstance, AxiosDefaults} from 'axios';
// import  Axios = require('axios');
import {toUrl} from './url';
console.log(`Axios`);
console.log(axios);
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
  return async function (requestConfig: IRequestConfig) {
    const {url, urlParams, query, handleError} = requestConfig;
    if (url && urlParams) {
      requestConfig.url = toUrl({
        path: url,
        params: urlParams,
        query
      });
      delete requestConfig.urlParams;
    }
    try {
      return await instance.request(requestConfig);
    } catch (err) {
      if (handleError) {
        handleError(err);
      } else {
        throw err;
      }
    }
  };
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
