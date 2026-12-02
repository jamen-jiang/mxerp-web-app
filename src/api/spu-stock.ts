import Alova from '@/alova';

/**
 * @description 镜片库存接口
 */
export default class SpuStockApi {
  //库存管理视图
  static query = (params: Warehouse.SpuStockRequest) => {
    let url = '/SpuStock/Query';
    return Alova.Get<Base.PageResponse<Warehouse.SpuStockResponse>>(url, { params, showLoading: true });
  };
  //获取范围
  static getSkuInfos = (productType: string, spuId: number, warehouseId: number) => {
    let url = '/SpuStock/GetSkuInfos';
    const params = { productType, spuId, warehouseId };
    return Alova.Get<Array<Base.SkuInfoResponse>>(url, { params, showLoading: true });
  };
  //导出库存详情列表
  static exportStockDetails = (productType: string, qtyType: string, keys: Array<number>) => {
    let url = '/SpuStock/ExportStockDetails';
    const data = { productType, qtyType, keys };
    return Alova.Download(url, data);
  };
  //获取库存区分正负导出的数据
  static exportDifferentiate = (data: Warehouse.SpuStockRequest) => {
    let url = '/SpuStock/ExportDifferentiate';
    return Alova.Download(url, data);
  };
}
