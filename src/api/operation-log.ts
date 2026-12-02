import Alova from '@/alova';

/**
 * @description 操作日志接口
 */
export default class OperationLogApi {
  //操作日志页面
  static query = (params: LogCenter.OperationLogRequest) => {
    let url = '/OperationLog/Query';
    return Alova.Get<Base.PageResponse<LogCenter.OperationLogResponse>>(url, { params, showLoading: true });
  };
  //操作日志详情
  static detail = (id: Number) => {
    let url = '/OperationLog/Detail';
    let params = { id: id };
    return Alova.Get<LogCenter.OperationLogResponse>(url, { params, showLoading: true });
  };
}
