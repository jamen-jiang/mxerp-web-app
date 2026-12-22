import Ky from '@/ky';

/** 出入库记录接口 */
export default class StockActionLogApi {
  // 出入库记录视图
  static query = (params: Warehouse.StockActionLogRequest) => {
    const url = '/StockActionLog/Query';
    return Ky.Get<Base.PagedResultDto<Warehouse.StockActionLogDto>>(url, { params, showLoading: true });
  };
}
