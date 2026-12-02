import Alova from '@/alova';

/**
 * @description 登录日志接口
 */
export default class SignInLogApi {
  //登录日志页面
  static query = (params: LogCenter.SignInLogRequest) => {
    const url = '/SignInLog/Query';
    return Alova.Get<Base.PageResponse<LogCenter.SignInLogResponse>>(url, { params, showLoading: true });
  };
}
