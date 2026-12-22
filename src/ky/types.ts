/**
 * ky 请求层的对外类型。
 * 字段含义与现有 alova 版本（@/alova/request）保持一致, 便于后续替换时对照。
 */

/** 单次请求可配置项 */
export type KyRequestConfig = {
  /** 查询参数: 空字符串 / null / undefined 会被过滤, 数组按 repeat 展开 */
  params?: Record<string, any>;
  /** 额外请求头 */
  headers?: Record<string, string>;
  /** 是否显示全局 loading */
  showLoading?: boolean;
  /** 中止信号 */
  signal?: AbortSignal;
};

/** 客户端初始化参数 */
export type KyClientOptions = {
  /** 与 alova 版本的 baseURL 含义一致: 开发环境是代理前缀, 生产环境是服务地址 */
  baseURL: string;
  /** 超时时间(毫秒) */
  timeout: number;
  /** 查询参数序列化: 默认实现见 index.ts（qs + 过滤空值 + arrayFormat repeat） */
  paramsSerializer: (params: Record<string, any>) => string;
};

/** 下载进度, 字段与 alova Method.onDownload 的事件对齐 */
export type DownloadProgress = {
  loaded: number;
  total: number;
};

/** 下载结果: 保存文件需要 Blob、文件名和响应头 */
export type DownloadResult = {
  data: Blob;
  headers: Headers;
  fileName?: string;
};

export type DownloadProgressListener = (event: DownloadProgress) => void;
