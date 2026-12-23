import Ky from '@/ky';

/**
 * @description 系统日志接口
 */
export default class SystemLogApi {
  //登录日志页面
  static query = (params: LogCenter.SystemLogRequest) => {
    let url = '/SystemLog/Query';
    return Ky.get<Base.PagedResultDto<LogCenter.SystemLogDto>>(url, { params, showLoading: true });
  };
}
