import Alova from '@/alova';

/**
 * @description 销售产品接口
 */
export default class SalesSpuApi {
  //获取销售产品列表基础数据
  static getBasicSalesSpuComboBoxItems = (productType?: string) => {
    const url = '/SalesSpu/GetBasicSalesSpuComboBoxItems';
    const params = { productType };
    return Alova.Get<Array<Base.ComboBoxItem>>(url, { params });
  };
  //获取销售产品列表基础数据
  static getBasicSalesSpus = (params: BasicData.GetBasicSalesSpusRequest) => {
    const url = '/SalesSpu/GetBasicSalesSpus';
    return Alova.Get<Array<BasicData.SalesSpuDto>>(url, { params });
  };
  //销售产品视图
  static query = (params: BasicData.SalesSpuRequest) => {
    const url = '/SalesSpu/Query';
    return Alova.Get<Base.PagedResultDto<BasicData.SalesSpuDto>>(url, { params, showLoading: true });
  };
  //销售产品详情
  static detail = (id: Number) => {
    const url = '/SalesSpu/Detail';
    const params = { id: id };
    return Alova.Get<BasicData.SalesSpuDto>(url, { params, showLoading: true });
  };
  //销售产品添加
  static add = (data: BasicData.SalesSpuDto) => {
    const url = '/SalesSpu/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //销售产品修改
  static modify = (data: BasicData.SalesSpuDto) => {
    const url = '/SalesSpu/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //销售产品删除
  static remove = (ids: Array<Number>) => {
    const url = '/SalesSpu/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //导出销售产品具体信息
  static exportSalesSpuSpecificInfos = (ids: Array<number>) => {
    const url = '/SalesSpu/ExportSalesSpuSpecificInfos';
    const data = { ids };
    return Alova.Download(url, data);
  };
  //销售产品导入模版导出
  static exportTemplate = (productType: string) => {
    const url = '/SalesSpu/ExportTemplate';
    const params = { productType };
    return Alova.Download(url, undefined, { params });
  };
  //销售产品的镜种导入模版导出
  static exportSalesSpuPriceTemplate = () => {
    const url = '/SalesSpu/ExportSalesSpuPriceTemplate';
    return Alova.Download(url, undefined);
  };
  //销售产品导入
  static import = (productType: string, file: File) => {
    const url = '/SalesSpu/Import';
    const data = { productType, file };
    return Alova.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //销售产品价格列表导入
  static importSalesSpuPrice = (productType: string, file: File) => {
    const url = '/SalesSpu/ImportSalesSpuPrice';
    const data = { productType, file };
    return Alova.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
}
