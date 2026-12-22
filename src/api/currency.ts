import Ky from '@/ky';

/**
 * @description 币种接口
 */
export default class CurrencyApi {
  //获取币种列表基础数据
  static getBasicCurrencies = () => {
    let url = '/Currency/GetBasicCurrencies';
    return Ky.Get(url);
  };
  //币种视图
  static query = (params: BasicData.CurrencyRequest) => {
    let url = '/Currency/Query';
    return Ky.Get<Base.PagedResultDto<BasicData.CurrencyDto>>(url, { params, showLoading: true });
  };
  //币种详情
  static detail = (id: Number) => {
    let url = '/Currency/Detail';
    let params = { id: id };
    return Ky.Get<BasicData.CurrencyDto>(url, { params, showLoading: true });
  };
  //币种添加
  static add = (data: BasicData.CurrencyDto) => {
    let url = '/Currency/Add';
    return Ky.Post(url, data, { showLoading: true });
  };
  //币种修改
  static modify = (data: BasicData.CurrencyDto) => {
    let url = '/Currency/Modify';
    return Ky.Put(url, data, { showLoading: true });
  };
  //币种删除
  static remove = (ids: Array<Number>) => {
    let url = '/Currency/Remove';
    const params = { ids };
    return Ky.Delete(url, undefined, { params, showLoading: true });
  };
  //币种导入
  static import = (file: File) => {
    let url = '/Currency/Import';
    let data = { file };
    return Ky.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //币种导入模版导出
  static exportTemplate = () => {
    let url = '/Currency/ExportTemplate';
    return Ky.Download(url, undefined);
  };
}
