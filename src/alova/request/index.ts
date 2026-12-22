import { useAuthStore, useRefStore } from '@/store/modules';
import { toFormData } from '@/utils/array';
import { Alova, createAlova, RequestBody } from 'alova';
import { createServerTokenAuthentication } from 'alova/client';
import VueHook, { VueHookType } from 'alova/vue';
import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import { customRequestAdapter } from './requestAdapter';
import { errorHandle, getAuthorization, openDownloadDialog } from './shared';
import { AlovaGenericsType, CustomMethodCreateConfig, CustomRequestAdapter, CustomRequestOptions } from './type';

// 后端统一返回 200, 业务状态写在 ApiResult 信封里
const isApiResult = (data: unknown): data is Base.ApiResult => typeof data === 'object' && data !== null && 'isSuccess' in data && 'status' in data;

class Request {
  // alova 实例
  private instance: Alova<AlovaGenericsType>;
  //加载次数
  private loadingNumber: number = 0;

  constructor(config: AxiosRequestConfig) {
    // 创建请求
    this.instance = customCreateAlova({
      axiosConfig: config,
      //关闭缓存
      cacheFor: null,
      /*
      tokenRefresher: {
        async isExpired(response) {
          return response.status === 401;
        },
        async handler(_response, _method) {
          try {
            const { refreshToken } = useAuthStore();
            await refreshToken();
            const stompStore = useStompStore();
            await stompStore.reconnect();

            //await handleRefreshToken();
          } catch (error) {
            // token刷新失败，跳转回登录页
            location.href = '/login';
            // 并抛出错误
            throw error;
          }
        },
      },
      */
      // 请求拦截器
      onRequest: async method => {
        const Authorization = getAuthorization();
        method.config.headers.Authorization = Authorization;
        this.addLoading(method.config.showLoading);
      },
      onSuccess: async (response, _method) => {
        const data = response.data;
        if (data.type == 'application/octet-stream') {
          return response;
        }
        if (typeof Blob !== 'undefined' && data instanceof Blob) {
          // 下载接口: 正常响应是 xlsx/zip/pdf 等二进制文件, 直接放行;
          // 只有错误响应会被后端写成 JSON, 这时才解析出 message。
          if (!/(json|text)/i.test(data.type)) {
            return response;
          }

          let text = '';
          try {
            text = await data.text();
          } catch {
            throw new AxiosError('下载失败', '500');
          }

          let result: any;
          try {
            result = JSON.parse(text);
          } catch {
            throw new AxiosError('下载失败', '500');
          }

          throw new AxiosError(result.message, String(result.status));
        }

        // 业务失败(参数校验/权限/业务异常等): HTTP 200 + 信封 isSuccess=false
        if (isApiResult(data) && !data.isSuccess) {
          throw new AxiosError(data.message, String(data.status));
        }

        return data;
      },
      onError: async (error, _method) => {
        debugger;
        // 接收到异常响应的处理开始
        // 优先使用后端信封里的 message: 业务异常的真正原因(如"品牌代码不能为空")只在这里,
        // 按状态码写死文案会把它吞掉。下载/导出类请求的响应体是 Blob, 需要先读文本再解析。
        let body: any = error?.response?.data;
        if (typeof Blob !== 'undefined' && body instanceof Blob) {
          try {
            body = /(json|text)/i.test(body.type) ? JSON.parse(await body.text()) : undefined;
          } catch {
            body = undefined;
          }
        } else if (typeof body === 'string') {
          try {
            body = JSON.parse(body);
          } catch {
            body = undefined;
          }
        }
        const backendMessage: string = typeof body?.message === 'string' ? body.message : '';
        let message = '';
        if (error && error.response) {
          // 1.公共错误处理
          // 2.根据响应码具体处理
          switch (error.response.status) {
            case 400:
              message = backendMessage || '错误请求(400)';
              break;
            case 401: {
              message = backendMessage || '登录已失效，请重新登录(401)';
              // 登录态失效: 清空本地登录信息并回到登录页, 避免停在启动页
              await useAuthStore().resetStore();
              break;
            }
            case 403:
              message = backendMessage || '拒绝访问(403)';
              break;
            case 404:
              message = backendMessage || '请求错误,未找到该资源(404)';
              // window.location.href = '/NotFound';
              break;
            case 405:
              message = backendMessage || '请求方法未允许(405)';
              break;
            case 408:
              message = backendMessage || '请求超时(408)';
              break;
            case 429:
              message = backendMessage || '重复操作(429)';
              break;
            case 500:
              message = backendMessage || '服务器端出错(500)';
              break;
            case 501:
              message = backendMessage || '网络未实现(501)';
              break;
            case 502:
              message = backendMessage || '网络错误(502)';
              break;
            case 503:
              message = backendMessage || '服务不可用(503)';
              break;
            case 504:
              message = backendMessage || '网络超时(504)';
              break;
            case 505:
              message = backendMessage || 'http版本不支持该请求(505)';
              break;
            default:
              message = backendMessage || `连接错误${error.response.status}`;
          }
        } else {
          // 超时处理
          if (JSON.stringify(error).includes('timeout')) {
            message = '服务器响应超时，请刷新当前页';
          } else {
            message = '连接服务器失败';
          }
        }
        return Promise.reject(new AxiosError(message, String(error.code ?? error.response?.status ?? ''), error.config, error.request, error.response));
      },
      onComplete: async method => {
        this.cancelLoading(method.config.showLoading);
      },
    });
  }
  Get<T = any>(url: string, config?: CustomMethodCreateConfig<Base.ApiResult<T>>) {
    return this.instance.Get(url, config);
  }
  Post<T = any>(url: string, data?: RequestBody, config?: CustomMethodCreateConfig<Base.ApiResult<T>>) {
    return this.instance.Post(url, data, config);
  }
  Put<T = any>(url: string, data?: RequestBody, config?: CustomMethodCreateConfig<Base.ApiResult<T>>) {
    return this.instance.Put(url, data, config);
  }
  Delete<T = any>(url: string, data?: RequestBody, config?: CustomMethodCreateConfig<Base.ApiResult<T>>) {
    return this.instance.Delete(url, data, config);
  }
  Upload<T = any>(url: string, data?: RequestBody, config?: CustomMethodCreateConfig<Base.ApiResult<T>>) {
    if (!config) {
      config = {};
    }
    config.headers = {
      'Content-Type': 'multipart/form-data',
    };
    return this.instance.Post(url, toFormData(data), config);
  }
  Download(url: string, data?: RequestBody, config?: CustomMethodCreateConfig<AxiosResponse<Blob>>) {
    const method = this.GetBlob(url, data, config);
    openDownloadDialog(method);
  }
  Blob(url: string, data?: RequestBody, config?: CustomMethodCreateConfig<AxiosResponse<Blob>>) {
    return new Promise<Blob>(async (resolve, reject) => {
      return await this.GetBlob(url, data, config)
        .then(response => {
          if (!response) return;
          resolve(response.data);
        })
        .catch((err: AxiosError) => {
          errorHandle(parseInt(err.code ?? ''), err.message);
          reject(err);
        });
    });
  }
  private GetBlob(url: string, data?: RequestBody, config?: CustomMethodCreateConfig<AxiosResponse<Blob>>) {
    if (!config) {
      config = {};
    }
    config.responseType = 'blob';
    let isForm = false;
    let newData = data;
    if (data instanceof Object) {
      const obj = data as Record<string, any>;
      for (let key in obj) {
        if (obj[key] instanceof File) {
          isForm = true;
          break;
        }
      }
    } else if ((data as any) instanceof File) {
      isForm = true;
    }
    if (isForm) {
      config.headers = {
        'Content-Type': 'multipart/form-data',
      };
      newData = toFormData(data);
    }
    const method = this.instance.Post(url, newData, config);
    return method;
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

const customCreateAlova = (options: CustomRequestOptions<AlovaGenericsType>) => {
  const { tokenRefresher, axiosConfig } = options;
  const { onAuthRequired, onResponseRefreshToken } = createServerTokenAuthentication<VueHookType, CustomRequestAdapter>({
    refreshTokenOnSuccess: {
      isExpired: (response, method) => tokenRefresher?.isExpired(response, method) || false,
      handler: async (response, method) => tokenRefresher?.handler(response, method),
    },
    refreshTokenOnError: {
      isExpired: (response, method) => tokenRefresher?.isExpired(response, method) || false,
      handler: async (response, method) => tokenRefresher?.handler(response, method),
    },
  });
  const instance = createAlova({
    ...options,
    statesHook: VueHook,
    requestAdapter: customRequestAdapter({
      axios: axios.create(axiosConfig),
    }),
    beforeRequest: onAuthRequired(options.onRequest),
    responded: onResponseRefreshToken({
      onSuccess: options.onSuccess,
      onComplete: options.onComplete,
      onError: options.onError,
    }),
  });
  return instance;
};
export default Request;
