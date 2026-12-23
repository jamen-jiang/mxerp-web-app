import type { KyInstance } from 'ky';
import { toFormData } from '@/utils/array';
import { useRefStore } from '@/store/modules';
import { RequestError } from './error';
import { normalizeError } from './hooks';
import { toKyBodyOptions } from './options';
import type { DownloadProgressListener, DownloadResult, KyRequestConfig } from './types';

/**
 * 下载任务: 对齐 alova Method 在下载弹窗里的用法。
 * - then/catch/finally: 等待下载完成
 * - abort: 关闭弹窗时取消请求
 * - onDownload: 进度回调, 返回取消监听的函数
 */
export class DownloadTask {
  private readonly controller = new AbortController();
  private readonly listeners = new Set<DownloadProgressListener>();
  private readonly promise: Promise<DownloadResult>;

  constructor(executor: (signal: AbortSignal, report: DownloadProgressListener) => Promise<DownloadResult>) {
    const report: DownloadProgressListener = event => this.listeners.forEach(listener => listener(event));
    this.promise = executor(this.controller.signal, report);
    // 弹窗挂 then/catch 之前失败时, 不触发全局 unhandledrejection, 错误仍通过 then/catch 暴露
    this.promise.catch(() => {});
  }

  /** 监听下载进度 */
  onDownload(listener: DownloadProgressListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** 取消下载(关闭弹窗时调用) */
  abort() {
    this.controller.abort();
    this.listeners.clear();
  }

  then<TResult1 = DownloadResult, TResult2 = never>(
    onfulfilled?: ((value: DownloadResult) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    return this.promise.then(onfulfilled, onrejected);
  }

  catch<TResult = never>(onrejected?: ((reason: any) => TResult | PromiseLike<TResult>) | null): Promise<DownloadResult | TResult> {
    return this.promise.catch(onrejected);
  }

  finally(onfinally?: (() => void) | null): Promise<DownloadResult> {
    return this.promise.finally(onfinally);
  }
}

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

/** 下载参数里带 File 时转成 multipart */
const normalizeDownloadData = (data: unknown): unknown => {
  if (data === null || data === undefined) return undefined;
  if (data instanceof FormData) return data;
  if (data instanceof File) return toFormData(data);
  if (typeof data === 'object') {
    const hasFile = Object.values(data as Record<string, unknown>).some(value => value instanceof File);
    if (hasFile) return toFormData(data);
  }
  return data;
};

/** 打开下载弹窗/直接取 Blob 的核心实现: 全部走同一个 ky 单例的 hooks */
export function createDownloadTask(client: KyInstance, url: string, data?: unknown, config?: KyRequestConfig) {
  return new DownloadTask(async (signal, report) => {
    try {
      const response = await client(url, {
        ...toKyBodyOptions(normalizeDownloadData(data), config),
        method: 'POST',
        signal,
        // fetch 的下载进度, 浏览器通过读取响应流派发
        onDownloadProgress: progress => report({ loaded: progress.transferredBytes, total: progress.totalBytes })
      });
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
      throw normalizeError(error);
    }
  });
}

export function blobWithClient(client: KyInstance, url: string, data?: unknown, config?: KyRequestConfig): Promise<Blob> {
  return createDownloadTask(client, url, data, config).then(result => result.data);
}

/** 直接通过全局弹窗下载 */
export function downloadWithClient(client: KyInstance, url: string, data?: unknown, config?: KyRequestConfig): DownloadTask {
  const task = createDownloadTask(client, url, data, config);
  useRefStore().downloadViewRef?.openDialog(task);
  return task;
}
