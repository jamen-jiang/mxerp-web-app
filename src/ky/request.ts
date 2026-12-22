import ky, { type KyInstance, type Options } from 'ky';
import { toFormData } from '@/utils/array';
import { useAuthStore, useRefStore } from '@/store/modules';
import { DownloadTask } from './download';
import { RequestError, statusMessage } from './error';
import { getAuthorization } from './shared';
import type { DownloadProgressListener, DownloadResult, KyClientOptions, KyRequestConfig } from './types';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

type SendConfig = KyRequestConfig & {
  /** 请求体: 普通对象按 JSON 发送, FormData/Blob/字符串等直接作为 body */
  body?: unknown;
};

/** 后端统一返回 200, 业务状态写在 ApiResult 信封里 */
const isApiResult = (data: unknown): data is Base.ApiResult => typeof data === 'object' && data !== null && 'isSuccess' in data && 'status' in data;

/** 读取响应体: 按 Content-Type 解析 json / text / 二进制 */
const readBody = async (response: Response): Promise<unknown> => {
  const contentType = response.headers.get('content-type') ?? '';
  if (/json/i.test(contentType)) {
    return response.json();
  }
  if (contentType.startsWith('text/')) {
    return response.text();
  }
  return response.blob();
};

/** 解析 Content-Disposition 文件名, 优先 RFC 5987 的 filename* */
export const parseFileName = (disposition: string | null): string | undefined => {
  if (!disposition) return undefined;
  const extended = /filename\*=UTF-8''([^;]+)/i.exec(disposition)?.[1];
  const plain = /filename="?([^";]+)"?/i.exec(disposition)?.[1];
  const code = (extended ?? plain)?.trim().replace(/^"|"$/g, '');
  if (!code) return undefined;
  try {
    return decodeURIComponent(code);
  } catch {
    return code;
  }
};

/**
 * ky 版请求客户端。
 * 方法签名与 alova 版本的 Request 一一对应, 业务侧 82 个 api 模块只需改 import 来源。
 */
export class Request {
  private readonly client: KyInstance;
  private readonly options: KyClientOptions;
  private loadingNumber = 0;

  constructor(options: KyClientOptions) {
    this.options = options;
    this.client = ky.create({
      // 与 alova 版本一致: dev 用代理前缀, 生产用服务地址(绝对地址时按 prefix 直接拼接)
      prefix: options.baseURL,
      // ky 默认会重试幂等请求, 与现有 axios 行为对齐: 关闭重试
      retry: 0,
      timeout: options.timeout,
      // 非 2xx 也交给下面统一解析, 拿到后端返回的 message
      throwHttpErrors: false,
      hooks: {
        beforeRequest: [
          ({ request }) => {
            const authorization = getAuthorization();
            if (authorization) {
              request.headers.set('Authorization', authorization);
            }
          }
        ]
      }
    });
  }

  Get<T = any>(url: string, config?: KyRequestConfig) {
    return this.send<Base.ApiResult<T>>('GET', url, config);
  }

  Post<T = any>(url: string, data?: unknown, config?: KyRequestConfig) {
    return this.send<Base.ApiResult<T>>('POST', url, { ...config, body: data });
  }

  Put<T = any>(url: string, data?: unknown, config?: KyRequestConfig) {
    return this.send<Base.ApiResult<T>>('PUT', url, { ...config, body: data });
  }

  Delete<T = any>(url: string, data?: unknown, config?: KyRequestConfig) {
    return this.send<Base.ApiResult<T>>('DELETE', url, { ...config, body: data });
  }

  Upload<T = any>(url: string, data?: unknown, config?: KyRequestConfig) {
    // Content-Type 交给 fetch 自动生成 multipart boundary, 不能手动写死
    return this.send<Base.ApiResult<T>>('POST', url, { ...config, body: toFormData(data) });
  }

  /** 打开下载弹窗 */
  Download(url: string, data?: unknown, config?: KyRequestConfig) {
    const task = this.createDownloadTask(url, data, config);
    useRefStore().downloadViewRef?.openDialog(task);
    return task;
  }

  /** 不经过弹窗, 直接拿到 Blob */
  Blob(url: string, data?: unknown, config?: KyRequestConfig): Promise<Blob> {
    return this.createDownloadTask(url, data, config).then(result => result.data);
  }

  private async send<T>(method: HttpMethod, url: string, config: SendConfig = {}): Promise<T> {
    const { params, headers, showLoading, signal, body } = config;
    this.addLoading(showLoading);
    try {
      const { input, prefix } = this.normalizeInput(url);
      const response = await this.client(input, {
        method,
        prefix,
        headers,
        searchParams: this.serializeParams(params),
        signal,
        ...this.buildBodyOptions(body)
      });
      if (!response.ok) {
        throw await this.toRequestError(response);
      }
      const data = await readBody(response);
      // 业务失败(参数校验/权限/业务异常等): HTTP 200 + 信封 isSuccess=false
      if (isApiResult(data) && !data.isSuccess) {
        throw new RequestError(data.message, data.status, response);
      }
      return data as T;
    } catch (error) {
      throw this.normalizeError(error);
    } finally {
      this.cancelLoading(showLoading);
    }
  }

  private createDownloadTask(url: string, data?: unknown, config?: KyRequestConfig) {
    return new DownloadTask(async (signal, report) => {
      this.addLoading(config?.showLoading);
      try {
        const { input, prefix } = this.normalizeInput(url);
        const response = await this.client(input, {
          method: 'POST',
          // 绝对地址时不拼前缀
          prefix,
          headers: config?.headers,
          signal,
          // fetch 的下载进度, 浏览器通过读取响应流派发
          onDownloadProgress: progress => report({ loaded: progress.transferredBytes, total: progress.totalBytes }),
          ...this.buildBodyOptions(this.normalizeDownloadData(data))
        });
        if (!response.ok) {
          throw await this.toRequestError(response);
        }
        const contentType = response.headers.get('content-type') ?? '';
        // 与 alova 版本一致: 下载接口返回 200 + JSON/text 说明后端用 JSON 表达了失败
        if (/json|text/i.test(contentType)) {
          const text = await response.text();
          let message = '下载失败';
          try {
            const body = JSON.parse(text);
            if (typeof body?.message === 'string') {
              message = body.message;
            }
          } catch {
            // 非 JSON 文本, 使用兜底文案
          }
          throw new RequestError(message, response.status, response);
        }
        const blob = await response.blob();
        return {
          data: blob,
          headers: response.headers,
          fileName: parseFileName(response.headers.get('content-disposition'))
        };
      } catch (error) {
        throw this.normalizeError(error);
      } finally {
        this.cancelLoading(config?.showLoading);
      }
    });
  }

  /** 普通对象按 json 发送; 其余(BodyInit)直接作为 body */
  private buildBodyOptions(body: unknown): Pick<Options, 'json' | 'body'> {
    if (body === undefined || body === null) return {};
    if (typeof body === 'string' || body instanceof FormData || body instanceof Blob || body instanceof URLSearchParams || body instanceof ArrayBuffer) {
      return { body: body as BodyInit };
    }
    return { json: body };
  }

  /** 下载参数里带 File 时转成 multipart, 与 alova 版 GetBlob 行为一致 */
  private normalizeDownloadData(data: unknown): unknown {
    if (data === null || data === undefined) return undefined;
    if (data instanceof FormData) return data;
    if (data instanceof File) return toFormData(data);
    if (typeof data === 'object') {
      const hasFile = Object.values(data as Record<string, unknown>).some(value => value instanceof File);
      if (hasFile) return toFormData(data);
    }
    return data;
  }

  /** 绝对地址不拼 baseURL; 相对地址去掉开头的 /, 由 ky 的 prefix 拼接 */
  private normalizeInput(url: string): { input: string; prefix?: string } {
    if (/^https?:\/\//i.test(url)) {
      return { input: url, prefix: '' };
    }
    return { input: url.replace(/^\/+/, ''), prefix: this.options.baseURL };
  }

  private serializeParams(params?: Record<string, any>): string | undefined {
    if (!params) return undefined;
    return this.options.paramsSerializer(params) || undefined;
  }

  /** 非 2xx: 优先用后端 ApiResult.message, 401 清空登录态(与 alova 版本一致) */
  private async toRequestError(response: Response): Promise<RequestError> {
    let backendMessage = '';
    try {
      const contentType = response.headers.get('content-type') ?? '';
      if (/json/i.test(contentType)) {
        const body = await response.json();
        backendMessage = typeof body?.message === 'string' ? body.message : '';
      } else if (contentType.startsWith('text/')) {
        backendMessage = await response.text();
      }
    } catch {
      backendMessage = '';
    }
    if (response.status === 401) {
      await useAuthStore().resetStore();
    }
    return new RequestError(backendMessage || statusMessage(response.status), response.status, response);
  }

  /** 网络错误/超时/取消归一成 RequestError */
  private normalizeError(error: unknown): RequestError {
    if (error instanceof RequestError) return error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      return new RequestError('请求已取消', 0);
    }
    const message = error instanceof Error && /timeout/i.test(`${error.name} ${error.message}`) ? '服务器响应超时，请刷新当前页' : '连接服务器失败';
    return new RequestError(message, 0);
  }

  private addLoading(showLoading: boolean = false) {
    if (showLoading) {
      this.loadingNumber++;
      if (this.loadingNumber === 1) {
        useRefStore().showLoading();
      }
    }
  }

  private cancelLoading(showLoading: boolean = false) {
    if (showLoading) {
      this.loadingNumber--;
      if (this.loadingNumber === 0) {
        useRefStore().hideLoading();
      }
    }
  }
}
