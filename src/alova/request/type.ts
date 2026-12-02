import { AlovaAxiosRequestConfig } from '@alova/adapter-axios';
import { AlovaDefaultCacheAdapter, AlovaGenerics, AlovaMethodCreateConfig, AlovaOptions, AlovaRequestAdapter, Method } from 'alova';
import { AxiosError, AxiosRequestConfig, AxiosResponse, AxiosResponseHeaders } from 'axios';

// 继承接口: 定义每个请求的拦截器并且设置请求状态显示
export type CustomRequestConfig = AlovaAxiosRequestConfig & {
  // 是否展示请求加载状态
  showLoading?: boolean;
};

export type CustomRequestAdapter = AlovaRequestAdapter<CustomRequestConfig, AxiosResponse, AxiosResponseHeaders>;

export type AlovaGenericsType = AlovaGenerics<any, any, CustomRequestConfig, AxiosResponse, AxiosResponseHeaders, AlovaDefaultCacheAdapter, AlovaDefaultCacheAdapter, any>;

export type CustomMethodCreateConfig<Responded> = AlovaMethodCreateConfig<AlovaGenericsType, Responded, unknown>;

export type CustomRequestOptions<AG extends AlovaGenericsType> = Omit<AlovaOptions<AG>, 'statesHook' | 'responded' | 'requestAdapter' | 'beforeRequest'> & {
  axiosConfig?: AxiosRequestConfig;
  /** The config to refresh token */
  tokenRefresher?: {
    /** detect the token is expired */
    isExpired(response: AG['Response'], Method: Method<AG>): Promise<boolean> | boolean;
    /** refresh token handler */
    handler(response: AG['Response'], Method: Method<AG>): Promise<void>;
  };
  onRequest?: (method: Method<AG>) => void | Promise<void>;
  onSuccess?: (response: AG['Response'], method: Method<AG>) => any;
  onError?: (error: AxiosError, method: Method<AG>) => void | Promise<void>;
  onComplete?: (method: Method<AG>) => any;
};
