import Alova from '@/alova';

/**
 * @description 税率接口
 */
export default class TaxRateApi {
  //获取税率列表基础数据
  static getBasicTaxRates = () => {
    let url = '/TaxRate/GetBasicTaxRates';
    return Alova.Get(url);
  };
  //税率视图
  static query = (params: BasicData.TaxRateRequest) => {
    let url = '/TaxRate/Query';
    return Alova.Get<Base.PageResponse<BasicData.TaxRateResponse>>(url, { params, showLoading: true });
  };
  //税率详情
  static detail = (id: Number) => {
    let url = '/TaxRate/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.TaxRateResponse>(url, { params, showLoading: true });
  };
  //税率添加
  static add = (data: BasicData.TaxRateResponse) => {
    let url = '/TaxRate/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //税率修改
  static modify = (data: BasicData.TaxRateResponse) => {
    let url = '/TaxRate/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //税率删除
  static remove = (ids: Array<Number>) => {
    let url = '/TaxRate/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
}
