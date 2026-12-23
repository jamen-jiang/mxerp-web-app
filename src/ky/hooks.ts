import type { AfterResponseHook, BeforeErrorHook, BeforeRequestHook } from 'ky';
import { useAuthStore, useRefStore } from '@/store/modules';
import { RequestError, statusMessage } from './error';
import { getAuthorization } from './shared';

/** 后端统一返回 200, 业务状态写在 ApiResult 信封里 */
const isApiResult = (data: unknown): data is Base.ApiResult => typeof data === 'object' && data !== null && 'isSuccess' in data && 'status' in data;

type LoadingContext = { showLoading?: boolean; loadingCounted?: boolean };

let loadingNumber = 0;

const beginLoading = (context: LoadingContext) => {
  if (!context.showLoading || context.loadingCounted) return;
  context.loadingCounted = true;
  loadingNumber++;
  if (loadingNumber === 1) useRefStore().showLoading();
};

const endLoading = (context: LoadingContext) => {
  if (!context.loadingCounted) return;
  context.loadingCounted = false;
  loadingNumber--;
  if (loadingNumber === 0) useRefStore().hideLoading();
};

export const beforeRequest: BeforeRequestHook = ({ request, options }) => {
  const authorization = getAuthorization();
  if (authorization) request.headers.set('Authorization', authorization);
  beginLoading(options.context as LoadingContext);
};

/** 非 2xx: 优先用后端 ApiResult.message, 401 清空登录态(与旧版一致) */
const toRequestError = async (response: Response): Promise<RequestError> => {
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
};

/** 业务失败(HTTP 200 + isSuccess=false)也在这里统一转成 RequestError */
export const afterResponse: AfterResponseHook = async ({ response, options }) => {
  try {
    if (!response.ok) throw await toRequestError(response);
    const contentType = response.headers.get('content-type') ?? '';
    if (/json/i.test(contentType)) {
      const data = await response.clone().json();
      if (isApiResult(data) && !data.isSuccess) {
        throw new RequestError(data.message, data.status, response);
      }
    }
  } finally {
    endLoading(options.context as LoadingContext);
  }
};

/** 网络错误/超时/取消归一成 RequestError */
export const normalizeError = (error: unknown): RequestError => {
  if (error instanceof RequestError) return error;
  if (error instanceof DOMException && error.name === 'AbortError') {
    return new RequestError('请求已取消', 0);
  }
  const message = error instanceof Error && /timeout/i.test(`${error.name} ${error.message}`) ? '服务器响应超时，请刷新当前页' : '连接服务器失败';
  return new RequestError(message, 0);
};

export const beforeError: BeforeErrorHook = ({ error, options }) => {
  endLoading(options.context as LoadingContext);
  return normalizeError(error);
};
