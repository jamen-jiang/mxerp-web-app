import Alova from '@/alova';

/** 采购单接口 */
export default class PurchaseOrderApi {
  // 采购单视图
  static query = async (params: Purchase.PurchaseOrderRequest) => {
    const url = '/PurchaseOrder/Query';
    return Alova.Get<Base.PageResponse<Purchase.PurchaseOrderResponse>>(url, { params, showLoading: true });
  };
  // 采购单详情
  static detail = async (id: number) => {
    const url = '/PurchaseOrder/Detail';
    const params = { id };
    return Alova.Get<Purchase.PurchaseOrderResponse>(url, { params, showLoading: true });
  };
  //产品列表
  static getSkuInfos = (id: Number) => {
    let url = '/PurchaseOrder/GetSkuInfos';
    let params = { id: id };
    return Alova.Get<Array<Purchase.PurchaseOrderItemResponse>>(url, { params, showLoading: true });
  };
  // 采购单添加
  static add = async (data: Purchase.PurchaseOrderResponse) => {
    const url = '/PurchaseOrder/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  // 采购单修改
  static modify = async (data: Purchase.PurchaseOrderResponse) => {
    const url = '/PurchaseOrder/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //采购单项删除
  static removeItem = (purchaseOrderId: number, ids: Array<number>) => {
    let url = '/PurchaseOrder/RemoveItem';
    const params = { purchaseOrderId, ids };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  // 采购单审核
  static check = async (ids: Array<number>) => {
    const url = '/PurchaseOrder/Check';
    const params = { ids };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  // 采购单弃审
  static unCheck = async (ids: Array<number>, remark: string) => {
    const url = '/PurchaseOrder/UnCheck';
    const params = { ids, remark };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  // 采购单完成
  static finish = async (ids: Array<number>) => {
    const url = '/PurchaseOrder/Finish';
    const params = { ids };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  // 采购单取消
  static cancel = (ids: Array<number>, remark: string) => {
    const url = '/PurchaseOrder/Cancel';
    const params = { ids, remark };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //导出明细列表
  static exportDetail = (ids: Array<number>) => {
    let url = '/PurchaseOrder/ExportDetail';
    const data = { ids };
    return Alova.Download(url, data);
  };
  //导出采购单
  static exportBill = async (id: Number) => {
    let url = '/PurchaseOrder/ExportBill';
    const data = { id };
    return Alova.Blob(url, data, { showLoading: true });
  };

  //生成入库批次
  static generateEnterStockOrder = (data: Warehouse.GenerateEnterStockOrderFromPurchaseOrder) => {
    let url = '/PurchaseOrder/GenerateEnterStockOrder';
    return Alova.Put(url, data, { showLoading: true });
  };
}
