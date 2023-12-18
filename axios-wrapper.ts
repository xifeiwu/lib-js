export interface IPath {
  url?: string;
  query?: {[key: string]: string | string[] | boolean | number | undefined};
  /**
   * variable in path, support the format:
   * '/v1.0/{groupId}/memeber/{useId}'
   * or
   * '/v1.0/:groupId/memeber/:useId'
   */
  urlParams?: {
    [key: string]: string;
  };
  /**
   * show error message by antd.message or not
   * default is false, as it is better not show error message than show an unexpected message to user.
   */
  // showErrorMessage?: boolean;
  // handleError?: (error) => void;
}
export type GeneralRequestConfig<T> = IPath & T;

/**
 * Change: remove axios from lib/fe to avoid install axios on every project use this common lib.
 * Here just describe modified type to handle urlParams which not existed in axios.
 * In order to use this type and logic, you need to import the following logic to your project's service layer.
 */
// import axios, {AxiosRequestConfig} from 'axios';
// import {GeneralRequestConfig, toUrl} from '@modules/lib/fe';
// export type IRequestConfig = GeneralRequestConfig<AxiosRequestConfig>;
// /**
//  * generate custom axios request
//  */
// export function axiosRequestFactory(defaultConfig: IRequestConfig = {}) {
//   const instance = axios.create(defaultConfig);
//   return async function request<T>(requestConfig: IRequestConfig) {
//     const {url, urlParams, query} = requestConfig;
//     requestConfig.url = toUrl({
//       path: url,
//       params: urlParams,
//       query,
//     });
//     if (urlParams) {
//       delete requestConfig.urlParams;
//     }
//     try {
//       return await instance.request<T>(requestConfig);
//     } catch (err) {
//       throw err;
//     }
//   };
// }

/** A request interceptor to handle url */
// export function requestInterceptor4Path<Config extends IPath>(config: Config) {
//   const {url, urlParams, query} = config;
//   if (!url) {
//     return config;
//   }
//   const newUrl = toUrl({
//     path: url,
//     params: urlParams,
//     query,
//   });
//   config.url = newUrl;
//   if (urlParams) {
//     delete config.urlParams;
//   }
//   return config;
// }
