import QS from 'qs';
import { getServiceBaseURL } from '@/utils/service';
import { Request } from './request';

const isHttpProxy = import.meta.env.DEV && import.meta.env.VITE_HTTP_PROXY === 'Y';
const { baseURL } = getServiceBaseURL(import.meta.env, isHttpProxy);

/** 与现有 Alova 单例参数保持一致: 同一套 baseURL / 超时 / 参数序列化 */
export const Ky = new Request({
  baseURL,
  // 20 分钟, 与 alova 版本一致
  timeout: 60 * 30000,
  paramsSerializer: params => {
    // 过滤空字符串 / null / undefined, 数组按 repeat 展开, 与 alova 版本一致
    const cleanedParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
    );
    return QS.stringify(cleanedParams, { arrayFormat: 'repeat' });
  }
});

export default Ky;
export { Request } from './request';
export { DownloadTask } from './download';
export { RequestError, isRequestError, statusMessage } from './error';
export { parseFileName } from './request';
export type { DownloadProgress, DownloadResult, KyClientOptions, KyRequestConfig } from './types';
