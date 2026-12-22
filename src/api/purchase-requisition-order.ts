import Alova from '@/alova';

/** 申购单接口 */
export default class PurchaseRequisitionOrderApi {
  // 申购单视图
  static query = async (params: PurchaseRequisition.PurchaseRequisitionOrderRequest) => {
    const url = '/PurchaseRequisitionOrder/Query';
    return Alova.Get<Base.PagedResultDto<PurchaseRequisition.PurchaseRequisitionOrderDto>>(url, { params, showLoading: true });
  };
  //申购单项列表
  static purchaseRequisitionOrderItems = (id: Number) => {
    let url = '/PurchaseRequisitionOrder/PurchaseRequisitionOrderItems';
    let params = { id: id };
    return Alova.Get<Array<PurchaseRequisition.PurchaseRequisitionOrderItemDto>>(url, { params, showLoading: true });
  };
  // 申购单详情
  static detail = (id?: Number, number?: string) => {
    const url = '/PurchaseRequisitionOrder/Detail';
    let params = { id, number };
    return Alova.Get<PurchaseRequisition.PurchaseRequisitionOrderDto>(url, { params, showLoading: true });
  };
  // 申购单添加
  static add = async (data: PurchaseRequisition.PurchaseRequisitionOrderDto) => {
    const url = '/PurchaseRequisitionOrder/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  // 申购单修改
  static modify = async (data: PurchaseRequisition.PurchaseRequisitionOrderDto) => {
    const url = '/PurchaseRequisitionOrder/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  // 申购单提交
  static commit = async (ids: Array<number>) => {
    const url = '/PurchaseRequisitionOrder/Commit';
    const params = { ids };
    return Alova.Put(url, undefined, { params });
  };
  // 申购单取消
  static cancel = (ids: Array<number>, remark: string) => {
    const url = '/PurchaseRequisitionOrder/Cancel';
    const params = { ids, remark };
    return Alova.Put(url, undefined, { params });
  };
  // 申购单采购审核
  static purchaseCheck = async (ids: Array<number>) => {
    const url = '/PurchaseRequisitionOrder/PurchaseCheck';
    const params = { ids };
    return Alova.Put(url, undefined, { params });
  };
  //申购单自动分配
  static automaticAssign = (ids: Array<number>) => {
    let url = '/PurchaseRequisitionOrder/AutomaticAssign';
    const params = { ids };
    return Alova.Put<string>(url, undefined, { params });
  };
  //申购单全订购
  static allCustomized = (ids: Array<number>) => {
    let url = '/PurchaseRequisitionOrder/AllCustomized';
    const params = { ids };
    return Alova.Put<string>(url, undefined, { params });
  };
  //申购单分配
  static assign = (data: PurchaseRequisition.AssignPurchaseRequisitionOrder) => {
    let url = '/PurchaseRequisitionOrder/Assign';
    return Alova.Post(url, data);
  };
  //生成出库批次
  static generateLeaveStockBatch = (data: PurchaseRequisition.GenerateBatch) => {
    let url = '/PurchaseRequisitionOrder/GenerateLeaveStockBatch';
    return Alova.Post(url, data);
  };
  //生成采购批次
  static generatePurchaseBatch = (data: PurchaseRequisition.GenerateBatch) => {
    let url = '/PurchaseRequisitionOrder/GeneratePurchaseBatch';
    return Alova.Post(url, data, { showLoading: true });
  };
  //申购单计划
  static getPlan = (id?: Number) => {
    let url = '/PurchaseRequisitionOrder/GetPlan';
    let params = { id };
    return Alova.Get<Plan.PlanDto>(url, { params, showLoading: true });
  };
  //导出申购单
  static exportBill = async (ids: Array<Number>) => {
    let url = '/PurchaseRequisitionOrder/ExportBill';
    const data = { ids };
    return Alova.Blob(url, data, { showLoading: true });
  };
}
