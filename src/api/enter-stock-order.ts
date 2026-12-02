import Alova from '@/alova';

/**
 * @description 入库单接口
 */
export default class EnterStockOrderApi {
  //入库单视图
  static query = (params: Warehouse.EnterStockOrderRequest) => {
    let url = '/EnterStockOrder/Query';
    return Alova.Get<Base.PageResponse<Warehouse.EnterStockOrderResponse>>(url, { params, showLoading: true });
  };
  //入库单详情
  static detail = (id?: Number, number?: string) => {
    let url = '/EnterStockOrder/Detail';
    let params = { id, number };
    return Alova.Get<Warehouse.EnterStockOrderResponse>(url, { params, showLoading: true });
  };
  //入库单项列表
  static getSkuInfos = (id: Number) => {
    let url = '/EnterStockOrder/GetSkuInfos';
    let params = { id: id };
    return Alova.Get<Array<Warehouse.EnterStockOrderItemResponse>>(url, { params, showLoading: true });
  };
  //入库单添加
  static add = (data: Warehouse.EnterStockOrderResponse) => {
    let url = '/EnterStockOrder/Add';
    return Alova.Post<string>(url, data, { showLoading: true });
  };
  //入库单修改
  static modify = (data: Warehouse.EnterStockOrderResponse) => {
    let url = '/EnterStockOrder/Modify';
    return Alova.Put<Warehouse.EnterStockOrderResponse>(url, data, { showLoading: true });
  };
  //入库单审核
  static check = (ids: Array<Number>) => {
    let url = '/EnterStockOrder/Check';
    const params = { ids };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //入库单弃审
  static unCheck = (ids: Array<Number>, remark: string) => {
    let url = '/EnterStockOrder/UnCheck';
    const params = { ids, remark };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //入库单取消
  static cancel = (ids: Array<Number>, remark: string) => {
    let url = '/EnterStockOrder/Cancel';
    const params = { ids, remark };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //入库单冲销
  static reversal = (data: Warehouse.GenerateRedEnterStockOrder) => {
    let url = '/EnterStockOrder/Reversal';
    return Alova.Post(url, data, { showLoading: true });
  };
  //导出明细列表
  static exportDetail = (ids: Array<number>) => {
    let url = '/EnterStockOrder/ExportDetail';
    const data = { ids };
    return Alova.Download(url, data);
  };
}
