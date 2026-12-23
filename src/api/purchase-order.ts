import Ky from '@/ky';

/** 采购单接口 */
export default class PurchaseOrderApi {
  // 采购单视图
  static query = async (params: Purchase.PurchaseOrderRequest) => {
    const url = '/PurchaseOrder/Query';
    return Ky.get<Base.PagedResultDto<Purchase.PurchaseOrderDto>>(url, { params, showLoading: true });
  };
  // 采购单详情
  static detail = async (id: number) => {
    const url = '/PurchaseOrder/Detail';
    const params = { id };
    return Ky.get<Purchase.PurchaseOrderDto>(url, { params, showLoading: true });
  };
  //产品列表
  static getSkuInfos = (id: Number) => {
    let url = '/PurchaseOrder/GetSkuInfos';
    let params = { id: id };
    return Ky.get<Array<Purchase.PurchaseOrderItemDto>>(url, { params, showLoading: true });
  };
  // 采购单添加
  static add = async (data: Purchase.PurchaseOrderDto) => {
    const url = '/PurchaseOrder/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  // 采购单修改
  static modify = async (data: Purchase.PurchaseOrderDto) => {
    const url = '/PurchaseOrder/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //采购单项删除
  static removeItem = (purchaseOrderId: number, ids: Array<number>) => {
    let url = '/PurchaseOrder/RemoveItem';
    const params = { purchaseOrderId, ids };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
  // 采购单审核
  static check = async (ids: Array<number>) => {
    const url = '/PurchaseOrder/Check';
    const params = { ids };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
  // 采购单弃审
  static unCheck = async (ids: Array<number>, remark: string) => {
    const url = '/PurchaseOrder/UnCheck';
    const params = { ids, remark };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
  // 采购单完成
  static finish = async (ids: Array<number>) => {
    const url = '/PurchaseOrder/Finish';
    const params = { ids };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
  // 采购单取消
  static cancel = (ids: Array<number>, remark: string) => {
    const url = '/PurchaseOrder/Cancel';
    const params = { ids, remark };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
  //导出明细列表
  static exportDetail = (ids: Array<number>) => {
    let url = '/PurchaseOrder/ExportDetail';
    const data = { ids };
    return Ky.download(url, data);
  };
  //导出采购单
  static exportBill = async (id: Number) => {
    let url = '/PurchaseOrder/ExportBill';
    const data = { id };
    return Ky.blob(url, data, { showLoading: true });
  };

  //生成入库批次
  static generateEnterStockOrder = (data: Warehouse.GenerateEnterStockOrderFromPurchaseOrder) => {
    let url = '/PurchaseOrder/GenerateEnterStockOrder';
    return Ky.put(url, data, { showLoading: true });
  };
}
