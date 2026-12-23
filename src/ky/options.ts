import type { Options } from 'ky';
import QS from 'qs';
import { toFormData } from '@/utils/array';
import type { KyRequestConfig } from './types';

/** 查询参数序列化: 过滤空值, 数组按 repeat 展开(保持原行为) */
export function serializeParams(params?: Record<string, any>): string | undefined {
  if (!params) return undefined;
  const cleanedParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  );
  return QS.stringify(cleanedParams, { arrayFormat: 'repeat' }) || undefined;
}

/** 把旧的 KyRequestConfig 转成 ky 原生 Options(只做字段名映射) */
export function toKyOptions(config?: KyRequestConfig): Options {
  const options: Options = {};
  if (config?.params) options.searchParams = serializeParams(config.params);
  if (config?.headers) options.headers = config.headers;
  if (config?.signal) options.signal = config.signal;
  if (config?.showLoading) options.context = { showLoading: true };
  return options;
}

/** post/put/delete 的请求体: 普通对象走 json, 其余 BodyInit 直接作为 body */
export function toKyBodyOptions(data: unknown, config?: KyRequestConfig): Options {
  const options = toKyOptions(config);
  if (data === undefined || data === null) return options;
  if (typeof data === 'string' || data instanceof FormData || data instanceof Blob || data instanceof URLSearchParams || data instanceof ArrayBuffer) {
    return { ...options, body: data as BodyInit };
  }
  return { ...options, json: data };
}

/** Upload: 先用 toFormData 转成 multipart, Content-Type 交给 fetch 自动生成 boundary */
export function toKyUploadOptions(data: unknown, config?: KyRequestConfig): Options {
  return { ...toKyOptions(config), body: toFormData(data) };
}
