/**
 * 统一的请求错误。
 * alova 版本抛的是 AxiosError, 这里用 RequestError 承载同样的信息：后端 message + HTTP 状态码。
 */
export class RequestError extends Error {
  /** HTTP 状态码, 网络错误/超时/取消为 0 */
  readonly status: number;
  /** 原始响应, 网络错误时不存在 */
  readonly response?: Response;

  constructor(message: string, status: number, response?: Response) {
    super(message);
    this.name = 'RequestError';
    this.status = status;
    this.response = response;
  }
}

export const isRequestError = (error: unknown): error is RequestError => error instanceof RequestError;

/** HTTP 状态码兜底文案, 与 alova 版本保持一致 */
export const statusMessage = (status: number): string => {
  switch (status) {
    case 400:
      return '错误请求(400)';
    case 401:
      return '登录已失效，请重新登录(401)';
    case 403:
      return '拒绝访问(403)';
    case 404:
      return '请求错误,未找到该资源(404)';
    case 405:
      return '请求方法未允许(405)';
    case 408:
      return '请求超时(408)';
    case 429:
      return '重复操作(429)';
    case 500:
      return '服务器端出错(500)';
    case 501:
      return '网络未实现(501)';
    case 502:
      return '网络错误(502)';
    case 503:
      return '服务不可用(503)';
    case 504:
      return '网络超时(504)';
    case 505:
      return 'http版本不支持该请求(505)';
    default:
      return `连接错误${status}`;
  }
};
