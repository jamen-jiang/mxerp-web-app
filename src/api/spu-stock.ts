import Ky from '@/ky';

/**
 * @description 镜片库存接口
 */
export default class SpuStockApi {
  //库存管理视图
  static query = (params: Warehouse.SpuStockRequest) => {
    let url = '/SpuStock/Query';
    return Ky.get<Base.PagedResultDto<Warehouse.SpuStockDto>>(url, { params, showLoading: true });
  };
  //获取范围
  static getSkuInfos = (productType: string, spuId: number, warehouseId: number) => {
    let url = '/SpuStock/GetSkuInfos';
    const params = { productType, spuId, warehouseId };
    return Ky.get<Array<Base.SkuInfoDto>>(url, { params, showLoading: true });
  };
  //导出库存详情列表
  static exportStockDetails = (productType: string, qtyType: string, keys: Array<number>) => {
    let url = '/SpuStock/ExportStockDetails';
    const data = { productType, qtyType, keys };
    return Ky.download(url, data);
  };
  //获取库存区分正负导出的数据
  static exportDifferentiate = (data: Warehouse.SpuStockRequest) => {
    let url = '/SpuStock/ExportDifferentiate';
    return Ky.download(url, data);
  };
}
