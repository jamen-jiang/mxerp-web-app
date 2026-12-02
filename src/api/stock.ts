import Alova from '@/alova';

/**
 * @description 库存接口
 */
export default class StockApi {
  //库存管理视图
  static query = (params: Warehouse.StockRequest) => {
    let url = '/Stock/Query';
    return Alova.Get<Base.PageResponse<Warehouse.StockResponse>>(url, { params, showLoading: true });
  };
  //库存详情
  static detail = (productType: string, skuId: number, warehouseId: number) => {
    let url = '/Stock/Detail';
    const params = { productType, skuId, warehouseId };
    return Alova.Get<Warehouse.StockResponse>(url, { params });
  };
}
