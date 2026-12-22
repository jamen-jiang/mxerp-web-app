import Ky from '@/ky';

/**
 * @description 命令日志接口
 */
export default class CommandLogApi {
  //命令日志页面
  static query = (params: LogCenter.CommandLogRequest) => {
    let url = '/CommandLog/Query';
    return Ky.Get<Base.PagedResultDto<LogCenter.CommandLogDto>>(url, { params, showLoading: true });
  };
  //命令日志详情
  static detail = (id: Number) => {
    let url = '/CommandLog/Detail';
    let params = { id: id };
    return Ky.Get<LogCenter.CommandLogDto>(url, { params, showLoading: true });
  };
}
