import {UrlProps} from './types';
import {getUrlPropsFromConfig, urlPropsToHref} from './url';

/**
 * NOTICE: try not use url of AxiosRequestConfig as it is not very clear: whether it is pathname or origin name, or href?
 */
export type GeneralRequestConfig<T> = Pick<
  UrlProps,
  'href' | 'origin' | 'pathname' | 'pathnameParams' | 'query' | 'hash' | 'url'
> &
  T;

/**
 * Change: remove axios dependency from lib/fe to avoid installing axios on every project that use this common lib.
 * Here just describe modified type to handle pathnameParams which not existed in axios.
 * In order to use this type and logic, you need to import the following logic to your project's service layer.
 */
// import {UrlProps, getUrlPropsFromConfig, urlPropsToHref} from './url';
// import axios, {AxiosError, AxiosRequestConfig, AxiosResponse} from 'axios';

// export type IRequestConfig = GeneralRequestConfig<AxiosRequestConfig>;
// export type RequestFunc = <T>(config: IRequestConfig) => Promise<AxiosResponse<T>>;
// /**
//  * generate custom axios request
//  */
// export function axiosRequestFactory(defaultConfig: IRequestConfig = {}) {
//   const instance = axios.create(defaultConfig);
//   return async function request<T>(requestConfig: IRequestConfig) {
//     const {urlProps, restProps} = getUrlPropsFromConfig(requestConfig);
//     const finalUrl = urlPropsToHref(urlProps);
//     try {
//       return await instance.request<T>({...restProps, url: finalUrl});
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
