import Alova from '@/alova';

/**
 * @description 采购批次接口
 */
export default class PurchaseBatchApi {
  //采购批次视图
  static query = (params: Purchase.PurchaseBatchRequest) => {
    let url = '/PurchaseBatch/Query';
    return Alova.Get<Base.PageResponse<Purchase.PurchaseBatchResponse>>(url, { params, showLoading: true });
  };
  //采购批次详情
  static detail = (id: Number) => {
    let url = '/PurchaseBatch/Detail';
    let params = { id: id };
    return Alova.Get<Purchase.PurchaseBatchResponse>(url, { params, showLoading: true });
  };
  static getByRelation = (relationType: string, relationId: number, relationItemId?: number | null) => {
    let url = '/PurchaseBatch/GetByRelation';
    let params = { relationType, relationId, relationItemId };
    return Alova.Get<Array<Purchase.PurchaseBatchResponse>>(url, { params, showLoading: true });
  };
  //采购批次项列表
  static getSkuInfos = (id: Number) => {
    let url = '/PurchaseBatch/GetSkuInfos';
    let params = { id: id };
    return Alova.Get<Array<Purchase.PurchaseBatchItemResponse>>(url, { params, showLoading: true });
  };
  // 采购批次添加
  static add = async (data: Purchase.PurchaseBatchResponse) => {
    const url = '/PurchaseBatch/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  // 采购批次修改
  static modify = async (data: Purchase.PurchaseBatchResponse) => {
    const url = '/PurchaseBatch/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //采购批次审核
  static check = (ids: Array<Number>, remark: string) => {
    let url = '/PurchaseBatch/Check';
    const params = { ids, remark };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //采购批次审核
  static unCheck = (ids: Array<Number>, remark: string) => {
    let url = '/PurchaseBatch/UnCheck';
    const params = { ids, remark };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //采购批次取消
  static cancel = (ids: Array<Number>, remark: string) => {
    let url = '/PurchaseBatch/Cancel';
    const params = { ids, remark };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //生成出库批次
  static generateLeaveStockBatch = (data: Purchase.GenerateLeaveStockBatchFromPurchaseBatch) => {
    let url = '/PurchaseBatch/GenerateLeaveStockBatch';
    return Alova.Post(url, data, { showLoading: true });
  };
  //自动生成出库批次
  static automaticGenerateLeaveStockBatch = (ids: Array<Number>) => {
    let url = '/PurchaseBatch/AutomaticGenerateLeaveStockBatch';
    const params = { ids };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //生成采购单
  static generatePurchaseOrder = (data: Purchase.GeneratePurchaseOrderFromBatchs) => {
    let url = '/PurchaseBatch/GeneratePurchaseOrder';
    return Alova.Post(url, data, { showLoading: true });
  };
  //导出明细列表
  static exportDetail = (ids: Array<number>, qtyType?: string | null) => {
    let url = '/PurchaseBatch/ExportDetail';
    const data = { ids, qtyType };
    return Alova.Download(url, data);
  };
  //导出明细汇总列表
  static exportDetailSummary = (ids: Array<number>, qtyType?: string | null) => {
    let url = '/PurchaseBatch/ExportDetailSummary';
    const data = { ids, qtyType };
    return Alova.Download(url, data);
  };
}
