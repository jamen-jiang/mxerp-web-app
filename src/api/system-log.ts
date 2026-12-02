import Alova from '@/alova';

/**
 * @description 系统日志接口
 */
export default class SystemLogApi {
  //登录日志页面
  static query = (params: LogCenter.SystemLogRequest) => {
    let url = '/SystemLog/Query';
    return Alova.Get<Base.PageResponse<LogCenter.SystemLogResponse>>(url, { params, showLoading: true });
  };
}
