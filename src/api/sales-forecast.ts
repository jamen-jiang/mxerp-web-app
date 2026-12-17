import Alova from '@/alova';

/** 销售预估接口 */
export default class SalesForecastApi {
  // 销售预估视图
  static query = (params: Distribution.SalesForecastRequest) => {
    const url = '/SalesForecast/Query';
    return Alova.Get<Base.PagedResultDto<Distribution.SalesForecastDto>>(url, { params, showLoading: true });
  };
  // 销售预估详情
  static detail = (id: number) => {
    const url = '/SalesForecast/Detail';
    return Alova.Get<Distribution.SalesForecastDto>(url, { params: { id }, showLoading: true });
  };
  // 销售预估添加
  static add = (data: Distribution.SalesForecastDto) => {
    const url = '/SalesForecast/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  // 销售预估修改
  static modify = (data: Distribution.SalesForecastDto) => {
    const url = '/SalesForecast/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  // 销售预估提交
  static submit = (ids: Array<number>) => {
    const url = '/SalesForecast/Submit';
    return Alova.Put(url, undefined, { params: { ids } });
  };
  // 销售预估取消
  static cancel = (ids: Array<number>) => {
    const url = '/SalesForecast/Cancel';
    return Alova.Put(url, undefined, { params: { ids } });
  };
  // 销售预估删除
  static remove = (ids: Array<number>) => {
    const url = '/SalesForecast/Remove';
    return Alova.Delete(url, undefined, { params: { ids } });
  };
}
