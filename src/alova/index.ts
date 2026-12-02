import Request from './request';
import QS from 'qs';
import { getServiceBaseURL } from '@/utils/service';
const isHttpProxy = import.meta.env.DEV && import.meta.env.VITE_HTTP_PROXY === 'Y';
const { baseURL } = getServiceBaseURL(import.meta.env, isHttpProxy);
// 携带参数
const Alova = new Request({
  baseURL: baseURL,
  timeout: 60 * 30000, //20分钟
  paramsSerializer: params => {
    // 核心修改：过滤掉值为空字符串、null 或 undefined 的字段
    const cleanedParams = Object.fromEntries(
      Object.entries(params).filter(([_, value]) => {
        return value !== '' && value !== null && value !== undefined;
      })
    );

    // 使用过滤后的参数进行序列化
    return QS.stringify(cleanedParams, { arrayFormat: 'repeat' });
  },
});

export default Alova;
