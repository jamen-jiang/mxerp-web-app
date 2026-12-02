import Alova from '@/alova';

/**
 * @description 出库单接口
 */
export default class LeaveStockOrderApi {
  //出库单视图
  static query = (params: Warehouse.LeaveStockOrderRequest) => {
    let url = '/LeaveStockOrder/Query';
    return Alova.Get<Base.PageResponse<Warehouse.LeaveStockOrderResponse>>(url, { params, showLoading: true });
  };
  //出库单详情
  static detail = (id?: Number, number?: string) => {
    let url = '/LeaveStockOrder/Detail';
    let params = { id, number };
    return Alova.Get<Warehouse.LeaveStockOrderResponse>(url, { params, showLoading: true });
  };
  //获取库存范围列表
  static getSkuInfos = (id: Number) => {
    let url = '/LeaveStockOrder/GetSkuInfos';
    let params = { id };
    return Alova.Get<Array<Base.SkuInfoResponse>>(url, { params, showLoading: true });
  };
  //出库单添加
  static add = (data: Warehouse.LeaveStockOrderResponse) => {
    let url = '/LeaveStockOrder/Add';
    return Alova.Post<string>(url, data, { showLoading: true });
  };
  //出库单修改
  static modify = (data: Warehouse.LeaveStockOrderResponse) => {
    let url = '/LeaveStockOrder/Modify';
    return Alova.Put<Warehouse.LeaveStockOrderResponse>(url, data, { showLoading: true });
  };
  //出库单审核
  static check = (ids: Array<Number>) => {
    let url = '/LeaveStockOrder/Check';
    const params = { ids };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //出库单取消
  static cancel = (ids: Array<Number>, remark: string) => {
    let url = '/LeaveStockOrder/Cancel';
    const params = { ids, remark };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //出库单冲销
  static reversal = (data: Warehouse.GenerateRedLeaveStockOrder) => {
    let url = '/LeaveStockOrder/Reversal';
    return Alova.Post(url, data, { showLoading: true });
  };
  //导出明细
  static exportDetail = (ids: Array<Number>) => {
    let url = '/LeaveStockOrder/ExportDetail';
    const data = { ids };
    return Alova.Download(url, data);
  };
  //导出产品用量明细
  static exportSpuUsageDetails = (data: Warehouse.ExportSpuUsageDetailsRequest) => {
    let url = '/LeaveStockOrder/ExportSpuUsageDetails';
    return Alova.Download(url, data);
  };
  //导出
  static exportPackingList = (ids: Array<Number>) => {
    let url = '/LeaveStockOrder/ExportPackingList';
    const data = { ids };
    return Alova.Download(url, data);
  };
  //供应商来货条码出库
  static supplierBarCodeLeaveStock = (businessType: string, warehouseCode: string, qty: number, barCode: string, remark?: string) => {
    let url = '/LeaveStockOrder/SupplierBarCodeLeaveStock';
    const data = { businessType, warehouseCode, qty, barCode, remark };
    return Alova.Post(url, data, { showLoading: true });
  };
  // static generateEnterStockOrder = (leaveStockOrderAssigns: Array<Warehouse.LeaveStockOrderAssignRequest>) => {
  //   let url = '/LeaveStockOrder/GenerateEnterStockOrder';
  //   const data = { leaveStockOrderAssigns };
  //   return Alova.Post(url, leaveStockOrderAssigns, { showLoading: true });
  // };
}
