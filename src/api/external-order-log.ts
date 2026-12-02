import Alova from '@/alova';

/**
 * @description 外部订单日志接口
 */
export default class ExternalOrderLogApi {
  //外部订单日志页面
  static query = (params: LogCenter.ExternalOrderLogRequest) => {
    let url = '/ExternalOrderLog/Query';
    return Alova.Get<Base.PageResponse<LogCenter.ExternalOrderLogResponse>>(url, { params, showLoading: true });
  };
  //外部订单日志详情
  static detail = (id: Number) => {
    let url = '/ExternalOrderLog/Detail';
    let params = { id: id };
    return Alova.Get<LogCenter.ExternalOrderLogResponse>(url, { params, showLoading: true });
  };
}
