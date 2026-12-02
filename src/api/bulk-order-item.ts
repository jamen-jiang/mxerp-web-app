import Alova from '@/alova';

/**
 * @description 批量订单项接口
 */
export default class BulkOrderItemApi {
  //批量订单视图
  static query = (params: Sales.BulkOrderItemQueryRequest) => {
    let url = '/BulkOrderItem/Query';
    return Alova.Get<Base.PageResponse<Sales.BulkOrderItemQueryResponse>>(url, { params, showLoading: true });
  };
  //批量订单详情
  static detail = (id?: Number) => {
    let url = '/BulkOrderItem/Detail';
    let params = { id };
    return Alova.Get<Sales.BulkOrderItemQueryResponse>(url, { params, showLoading: true });
  };
  //批量订单项自动分配
  static automaticAssign = (ids: Array<number>) => {
    let url = '/BulkOrderItem/AutomaticAssign';
    const params = { ids };
    return Alova.Put<string>(url, undefined, { params });
  };
  //批量订单项全订购
  static allCustomized = (ids: Array<number>) => {
    let url = '/BulkOrderItem/AllCustomized';
    const params = { ids };
    return Alova.Put<string>(url, undefined, { params });
  };
  //批量订单项分配
  static assign = (data: Sales.AssignBulkOrderItem) => {
    let url = '/BulkOrderItem/Assign';
    return Alova.Post(url, data);
  };
  //批量订单项确认
  static confirm = (ids: Array<number>) => {
    let url = '/BulkOrderItem/Confirm';
    const params = { ids };
    return Alova.Put<string>(url, undefined, { params });
  };
  //批量订单项取消确认
  static unConfirm = (ids: Array<number>) => {
    let url = '/BulkOrderItem/UnConfirm';
    const params = { ids };
    return Alova.Put<string>(url, undefined, { params });
  };
  //批量订单项Sku列表
  static getSkuInfos = (id: Number) => {
    let url = '/BulkOrderItem/GetSkuInfos';
    let params = { id: id };
    return Alova.Get<Array<Sales.BulkOrderItemSkuInfoResponse>>(url, { params, showLoading: true });
  };
  //导出明细
  static exportDetail = (ids: Array<Number>) => {
    let url = '/BulkOrderItem/ExportDetail';
    const data = { ids };
    return Alova.Download(url, data);
  };
  //批量订单项计划
  static getPlan = (id?: Number) => {
    let url = '/BulkOrderItem/GetPlan';
    let params = { id };
    return Alova.Get<Plan.PlanResponse>(url, { params, showLoading: true });
  };
}
