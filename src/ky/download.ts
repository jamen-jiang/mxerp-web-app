import type { DownloadProgressListener, DownloadResult } from './types';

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
