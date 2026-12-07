import Alova from '@/alova';

/**
 * @description 销售Sku接口
 */
export default class SalesSkuApi {
  //获取产品列表基础数据
  static getBasicSalesSkus = (params: BasicData.SalesSkuRequest) => {
    let url = '/SalesSku/GetBasicSalesSkus';
    return Alova.Get<Base.PagedResultDto<BasicData.SalesSkuDto>>(url, { params, showLoading: true });
  };
  //销售Sku视图
  static query = (params: BasicData.SalesSkuRequest) => {
    let url = '/SalesSku/Query';
    return Alova.Get<Base.PagedResultDto<BasicData.SalesSkuDto>>(url, { params, showLoading: true });
  };
  //销售Sku详情
  static detail = (id: Number) => {
    let url = '/SalesSku/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.SalesSkuDto>(url, { params, showLoading: true });
  };
  //销售Sku添加
  static add = (data: BasicData.SalesSkuDto) => {
    let url = '/SalesSku/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //销售Sku修改
  static modify = (data: BasicData.SalesSkuDto) => {
    let url = '/SalesSku/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //销售Sku删除
  static remove = (ids: Array<Number>) => {
    let url = '/SalesSku/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //销售Sku导入模版导出
  static exportTemplate = (productType: string) => {
    let url = '/SalesSku/ExportTemplate';
    const params = { productType };
    return Alova.Download(url, undefined, { params });
  };
  //销售Sku导入
  static import = (productType: string, file: File) => {
    let url = '/SalesSku/Import';
    const data = { productType, file };
    return Alova.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
}
