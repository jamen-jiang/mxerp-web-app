import ky from 'ky';
import { blobWithClient, downloadWithClient } from './download';
import { afterResponse, beforeError, beforeRequest } from './hooks';
import { toKyBodyOptions, toKyOptions, toKyUploadOptions } from './options';
import type { KyRequestConfig } from './types';
import { getServiceBaseURL } from '@/utils/service';

const isHttpProxy = import.meta.env.DEV && import.meta.env.VITE_HTTP_PROXY === 'Y';
const { baseURL } = getServiceBaseURL(import.meta.env, isHttpProxy);

/** 全局唯一的 ky 单例: 只放 baseURL / 超时 / 重试 / hooks */
const instance = ky.create({
  prefix: baseURL,
  // 20 分钟, 与 alova 版本一致
  timeout: 60 * 30000,
  // ky 默认会重试幂等请求, 与现有 axios 行为对齐: 关闭重试
  retry: 0,
  // 非 2xx 也交给 afterResponse 统一解析, 拿到后端返回的 message
  throwHttpErrors: false,
  hooks: {
    beforeRequest: [beforeRequest],
    afterResponse: [afterResponse],
    beforeError: [beforeError]
  }
});

/** 薄对象封装: 调用处只关心 url、data 和 KyRequestConfig */
export const Ky = {
  get<T = any>(url: string, config?: KyRequestConfig): Promise<Base.ApiResult<T>> {
    return instance.get(url, toKyOptions(config)).json<Base.ApiResult<T>>();
  },
  post<T = any>(url: string, data?: unknown, config?: KyRequestConfig): Promise<Base.ApiResult<T>> {
    return instance.post(url, toKyBodyOptions(data, config)).json<Base.ApiResult<T>>();
  },
  put<T = any>(url: string, data?: unknown, config?: KyRequestConfig): Promise<Base.ApiResult<T>> {
    return instance.put(url, toKyBodyOptions(data, config)).json<Base.ApiResult<T>>();
  },
  delete<T = any>(url: string, data?: unknown, config?: KyRequestConfig): Promise<Base.ApiResult<T>> {
    return instance.delete(url, toKyBodyOptions(data, config)).json<Base.ApiResult<T>>();
  },
  upload<T = any>(url: string, data?: unknown, config?: KyRequestConfig): Promise<Base.ApiResult<T>> {
    return instance.post(url, toKyUploadOptions(data, config)).json<Base.ApiResult<T>>();
  },
  /** 打开下载弹窗 */
  download(url: string, data?: unknown, config?: KyRequestConfig) {
    return downloadWithClient(instance, url, data, config);
  },
  /** 不经过弹窗, 直接拿到 Blob */
  blob(url: string, data?: unknown, config?: KyRequestConfig) {
    return blobWithClient(instance, url, data, config);
  }
};

export default Ky;
export { DownloadTask, parseFileName } from './download';
export { RequestError, isRequestError, statusMessage } from './error';
export type { DownloadProgress, DownloadResult, KyClientOptions, KyRequestConfig } from './types';
