import Alova from '@/alova';

/**
 * @description 币种接口
 */
export default class CurrencyApi {
  //获取币种列表基础数据
  static getBasicCurrencies = () => {
    let url = '/Currency/GetBasicCurrencies';
    return Alova.Get(url);
  };
  //币种视图
  static query = (params: BasicData.CurrencyRequest) => {
    let url = '/Currency/Query';
    return Alova.Get<Base.PagedResultDto<BasicData.CurrencyDto>>(url, { params, showLoading: true });
  };
  //币种详情
  static detail = (id: Number) => {
    let url = '/Currency/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.CurrencyDto>(url, { params, showLoading: true });
  };
  //币种添加
  static add = (data: BasicData.CurrencyDto) => {
    let url = '/Currency/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //币种修改
  static modify = (data: BasicData.CurrencyDto) => {
    let url = '/Currency/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //币种删除
  static remove = (ids: Array<Number>) => {
    let url = '/Currency/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //币种导入
  static import = (file: File) => {
    let url = '/Currency/Import';
    let data = { file };
    return Alova.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //币种导入模版导出
  static exportTemplate = () => {
    let url = '/Currency/ExportTemplate';
    return Alova.Download(url, undefined);
  };
}
