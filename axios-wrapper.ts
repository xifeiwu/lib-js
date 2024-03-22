import {UrlProps} from './url';

export type GeneralRequestConfig<T> = Pick<UrlProps, 'pathname' | 'pathnameParams' | 'query'> & {
  url?: string;
} & T;

/**
 * Change: remove axios dependency from lib/fe to avoid installing axios on every project that use this common lib.
 * Here just describe modified type to handle pathnameParams which not existed in axios.
 * In order to use this type and logic, you need to import the following logic to your project's service layer.
 */
// import axios, {AxiosRequestConfig} from 'axios';
// import {GeneralRequestConfig, urlPropsToHref} from '@modules/lib/fe';
// export type IRequestConfig = GeneralRequestConfig<AxiosRequestConfig>;
/**
 * generate custom axios request
 */
// export function axiosRequestFactory(defaultConfig: IRequestConfig = {}) {
//   const instance = axios.create(defaultConfig);
//   return async function request<T>(requestConfig: IRequestConfig) {
//     const {url, pathname, pathnameParams, query, ...rest} = requestConfig;
//     requestConfig.url = urlPropsToHref({
//       pathname: url ? url : pathname,
//       pathnameParams,
//       query,
//     });
//     try {
//       return await instance.request<T>(rest);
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
