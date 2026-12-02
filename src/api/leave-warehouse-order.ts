import Alova from '@/alova';

/**
 * @description 出仓单接口
 */
export default class LeaveWarehouseOrderApi {
  //出仓单视图
  static query = (params: Sales.LeaveWarehouseOrderRequest) => {
    let url = '/LeaveWarehouseOrder/Query';
    return Alova.Get<Base.PageResponse<Sales.LeaveWarehouseOrderResponse>>(url, { params, showLoading: true });
  };
  //出仓单项列表
  static leaveWarehouseOrderItems = (id: Number) => {
    let url = '/LeaveWarehouseOrder/LeaveWarehouseOrderItems';
    let params = { id: id };
    return Alova.Get<Array<Sales.LeaveWarehouseOrderItemResponse>>(url, { params, showLoading: true });
  };
  //出仓单详情
  static detail = (id: Number) => {
    let url = '/LeaveWarehouseOrder/Detail';
    let params = { id: id };
    return Alova.Get<Sales.LeaveWarehouseOrderResponse>(url, { params, showLoading: true });
  };
  //添加
  static add = (data: Sales.LeaveWarehouseOrderResponse) => {
    let url = '/LeaveWarehouseOrder/Add';
    return Alova.Post<Sales.LeaveWarehouseOrderResponse>(url, data, { showLoading: true });
  };
  //修改
  static modify = (data: Sales.LeaveWarehouseOrderResponse) => {
    let url = '/LeaveWarehouseOrder/Modify';
    return Alova.Put<Sales.LeaveWarehouseOrderResponse>(url, data, { showLoading: true });
  };
  //出仓单删除
  static remove = (ids: Array<Number>) => {
    let url = '/LeaveWarehouseOrder/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //导出出库单
  static exportBill = async (ids: Array<Number>) => {
    let url = '/LeaveWarehouseOrder/ExportBill';
    const data = { ids };
    return Alova.Blob(url, data, { showLoading: true });
  };
  //导出发票
  static exportInvoiceBill = async (ids: Array<Number>, isShowTitle: boolean) => {
    let url = '/LeaveWarehouseOrder/ExportInvoiceBill';
    const data = { ids, isShowTitle };
    return Alova.Blob(url, data, { showLoading: true });
  };
  //导出发票
  static exportInvoiceBillExcelReport = async (ids: Array<Number>, isShowTitle: boolean) => {
    let url = '/LeaveWarehouseOrder/ExportInvoiceBillExcelReport';
    const data = { ids, isShowTitle };
    return Alova.Download(url, data);
  };
  //导出对账单
  static exportStatementBill = async (month: string, companyId: number, isShowTitle: boolean) => {
    let url = '/LeaveWarehouseOrder/ExportStatementBill';
    let data = { month, companyId, isShowTitle };
    return Alova.Blob(url, data, { showLoading: true });
  };
  //导出对账单
  static exportStatementBillExcelReport = async (month: string, companyId: number, isShowTitle: boolean) => {
    let url = '/LeaveWarehouseOrder/ExportStatementBillExcelReport';
    const data = { month, companyId, isShowTitle };
    return Alova.Download(url, data);
  };
  //批量更新创建时间
  static batchModifyCreatedOn = (ids: Array<number>, createdOn: Date) => {
    let url = '/LeaveWarehouseOrder/BatchModifyCreatedOn';
    const data = { ids, createdOn };
    return Alova.Put(url, data, { showLoading: true });
  };
}
