import Alova from '@/alova';

/** 镜片出入库记录接口 */
export default class SpuStockActionLogApi {
  // 出入库记录分页查询
  static query = (params: Warehouse.SpuStockActionLogRequest) => {
    const url = '/SpuStockActionLog/Query';
    return Alova.Get<Base.PageResponse<Warehouse.SpuStockActionLogResponse>>(url, { params, showLoading: true });
  };
  // 获取范围
  static getSkuInfos = (
    productType: string,
    stockActionOrderType: string,
    stockActionOrderId: number,
    relationType: string | undefined | null,
    storeId: number | undefined | null,
    companyId: number | undefined | null,
    spuId: number,
    warehouseId: number
  ) => {
    const url = '/SpuStockActionLog/GetSkuInfos';
    const params = { productType, stockActionOrderType, stockActionOrderId, relationType, storeId, companyId, spuId, warehouseId };
    return Alova.Get<Array<Base.SkuInfoResponse>>(url, { params, showLoading: true });
  };
}
