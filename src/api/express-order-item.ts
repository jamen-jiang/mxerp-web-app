import Ky from '@/ky';

/**
 * @description 快递单项接口
 */
export default class ExpressOrderItemApi {
  //快递单视图
  static query = (params: Warehouse.ExpressOrderItemRequest) => {
    let url = '/ExpressOrderItem/Query';
    return Ky.Get<Base.PagedResultDto<Warehouse.ExpressOrderItemDto>>(url, { params, showLoading: true });
  };
}
