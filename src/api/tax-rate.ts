import Ky from '@/ky';

/**
 * @description 税率接口
 */
export default class TaxRateApi {
  //获取税率列表基础数据
  static getBasicTaxRates = () => {
    let url = '/TaxRate/GetBasicTaxRates';
    return Ky.get(url);
  };
  //税率视图
  static query = (params: BasicData.TaxRateRequest) => {
    let url = '/TaxRate/Query';
    return Ky.get<Base.PagedResultDto<BasicData.TaxRateDto>>(url, { params, showLoading: true });
  };
  //税率详情
  static detail = (id: Number) => {
    let url = '/TaxRate/Detail';
    let params = { id: id };
    return Ky.get<BasicData.TaxRateDto>(url, { params, showLoading: true });
  };
  //税率添加
  static add = (data: BasicData.TaxRateDto) => {
    let url = '/TaxRate/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //税率修改
  static modify = (data: BasicData.TaxRateDto) => {
    let url = '/TaxRate/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //税率删除
  static remove = (ids: Array<Number>) => {
    let url = '/TaxRate/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  };
  //税率导入
  static import = (file: File) => {
    let url = '/TaxRate/Import';
    let data = { file };
    return Ky.upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //税率导入模版导出
  static exportTemplate = () => {
    let url = '/TaxRate/ExportTemplate';
    return Ky.download(url, undefined);
  };
}
