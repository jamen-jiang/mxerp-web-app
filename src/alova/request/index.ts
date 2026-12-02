import { Alova, createAlova, RequestBody } from 'alova';
import VueHook, { VueHookType } from 'alova/vue';
import { errorHandle, getAuthorization, openDownloadDialog } from './shared';
import { useAuthStore, useRefStore, useStompStore } from '@/store/modules';
import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import { toFormData } from '@/utils/array';
import { AlovaGenericsType, CustomMethodCreateConfig, CustomRequestAdapter, CustomRequestOptions } from './type';
import { createServerTokenAuthentication } from 'alova/client';
import { customRequestAdapter } from './requestAdapter';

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
      // 请求拦截器
      onRequest: async method => {
        const Authorization = getAuthorization();
        method.config.headers.Authorization = Authorization;
        this.addLoading(method.config.showLoading);
        const stompStore = useStompStore();
        await stompStore.reconnect();
      },
      onSuccess: async (response, _method) => {
        const data = response.data;
        if (data.type == 'application/octet-stream') {
          return response;
        }
        if (data.constructor.name == 'Blob') {
          const reader = new FileReader();
          reader.readAsText(data);
          return new Promise((_resolve, reject) => {
            // 处理load事件。该事件在读取操作完成时触发
            reader.onload = (e: any) => {
              const result = JSON.parse(e.target.result);
              //errorHandle(result.status, result.message);
              //debugger;
              // switch (result.status) {
              //   case 100: {
              //     const refStore = useRefStore();
              //     refStore.logViewRef.appendLog(result.message);
              //     return;
              //   }
              // }
              return reject(new AxiosError(result.message, result.status));
              //return reject(new AxiosError(result.message, result.status));
            };
          });
        } else {
          switch (data.status) {
            case 200: {
              return data;
            }
            case 100: {
              const refStore = useRefStore();
              refStore.logViewRef.appendLog(data.message);
              return data;
            }
            default: {
              errorHandle(data.status, data.message);
              return Promise.reject(response);
            }
          }
        }
      },
      onError: async (error, _method) => {
        // 接收到异常响应的处理开始
        let message = '';
        if (error && error.response) {
          // 1.公共错误处理
          // 2.根据响应码具体处理
          switch (error.response.status) {
            case 400:
              message = '错误请求(400)';
              break;
            case 401:
              message = '登录已失效，请重新登录(401)';
              break;
            case 403:
              message = '拒绝访问(403)';
              break;
            case 404:
              message = '请求错误,未找到该资源(404)';
              // window.location.href = '/NotFound';
              break;
            case 405:
              message = '请求方法未允许(405)';
              break;
            case 408:
              message = '请求超时(408)';
              break;
            case 429:
              message = '重复操作(429)';
              break;
            case 500:
              message = '服务器端出错(500)';
              break;
            case 501:
              message = '网络未实现(501)';
              break;
            case 502:
              message = '网络错误(502)';
              break;
            case 503:
              message = '服务不可用(503)';
              break;
            case 504:
              message = '网络超时(504)';
              break;
            case 505:
              message = 'http版本不支持该请求(505)';
              break;
            default:
              message = `连接错误${error.response.status}`;
          }
        } else {
          // 超时处理
          if (JSON.stringify(error).includes('timeout')) {
            message = '服务器响应超时，请刷新当前页';
          } else {
            message = '连接服务器失败';
          }
        }
        window.$message?.error(message);
        return Promise.reject(new AxiosError(message, error.code));
      },
      onComplete: async method => {
        this.cancelLoading(method.config.showLoading);
      },
    });
  }
  Get<T = any>(url: string, config?: CustomMethodCreateConfig<Base.ApiResponse<T>>) {
    return this.instance.Get(url, config);
  }
  Post<T = any>(url: string, data?: RequestBody, config?: CustomMethodCreateConfig<Base.ApiResponse<T>>) {
    return this.instance.Post(url, data, config);
  }
  Put<T = any>(url: string, data?: RequestBody, config?: CustomMethodCreateConfig<Base.ApiResponse<T>>) {
    return this.instance.Put(url, data, config);
  }
  Delete<T = any>(url: string, data?: RequestBody, config?: CustomMethodCreateConfig<Base.ApiResponse<T>>) {
    return this.instance.Delete(url, data, config);
  }
  Upload<T = any>(url: string, data?: RequestBody, config?: CustomMethodCreateConfig<Base.ApiResponse<T>>) {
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
          if (err.code?.toString() == '100') {
            const refStore = useRefStore();
            refStore.logViewRef.appendLog(err.message);
          } else {
            errorHandle(parseInt(err.code ?? ''), err.message);
          }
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
