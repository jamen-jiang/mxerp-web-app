import Ky from '@/ky';

/**
 * @description Sku接口
 */
export default class SkuApi {
  //获取产品列表基础数据
  static getBasicSkus = (params: BasicData.SkuRequest) => {
    let url = '/Sku/GetBasicSkus';
    return Ky.get<Base.PagedResultDto<BasicData.SkuDto>>(url, { params, showLoading: true });
  };
  //Sku视图
  static query = (params: BasicData.SkuRequest) => {
    let url = '/Sku/Query';
    return Ky.get<Base.PagedResultDto<BasicData.SkuDto>>(url, { params, showLoading: true });
  };
  //Sku详情
  static detail = (id: Number) => {
    let url = '/Sku/Detail';
    let params = { id: id };
    return Ky.get<BasicData.SkuDto>(url, { params, showLoading: true });
  };
  //Sku添加
  static add = (data: BasicData.SkuDto) => {
    let url = '/Sku/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //Sku修改
  static modify = (data: BasicData.SkuDto) => {
    let url = '/Sku/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //恢复Sku订购
  static enable = (ids: Array<Number>) => {
    let url = '/Sku/Enable';
    const params = { ids };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
  //Sku停订
  static disable = (ids: Array<Number>) => {
    let url = '/Sku/Disable';
    const params = { ids };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
  //Sku删除
  static remove = (ids: Array<Number>) => {
    let url = '/Sku/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  };
  //产品导入模版导出
  static exportTemplate = (productType: string) => {
    let url = '/Sku/ExportTemplate';
    const params = { productType };
    return Ky.download(url, undefined, { params });
  };
  //产品导入
  static import = (productType: string, file: File) => {
    let url = '/Sku/Import';
    let data = { productType, file };
    return Ky.upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
}
