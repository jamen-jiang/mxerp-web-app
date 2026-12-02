import Alova from '@/alova';

/**
 * @description 快递单项接口
 */
export default class ExpressOrderItemApi {
  //快递单视图
  static query = (params: Warehouse.ExpressOrderItemRequest) => {
    let url = '/ExpressOrderItem/Query';
    return Alova.Get<Base.PagedResultDto<Warehouse.ExpressOrderItemDto>>(url, { params, showLoading: true });
  };
}
