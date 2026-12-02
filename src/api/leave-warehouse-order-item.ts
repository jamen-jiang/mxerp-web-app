import Alova from '@/alova';

/**
 * @description 出仓单项接口
 */
export default class LeaveWarehouseOrderItemApi {
  //出仓单项视图
  static query = (params: Sales.LeaveWarehouseOrderItemQueryRequest) => {
    let url = '/LeaveWarehouseOrderItem/Query';
    return Alova.Get<Base.PageResponse<Sales.LeaveWarehouseOrderItemQueryResponse>>(url, { params, showLoading: true });
  };
}
