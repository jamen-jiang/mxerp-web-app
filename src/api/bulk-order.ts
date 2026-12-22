import Ky from '@/ky';
/**
 * @description 批量订单接口
 */
export default class BulkOrderApi {
  //批量订单视图
  static query = (params: Sales.BulkOrderRequest) => {
    let url = '/BulkOrder/Query';
    return Ky.Get<Base.PagedResultDto<Sales.BulkOrderDto>>(url, { params, showLoading: true });
  };
  //批量订单项列表
  static getItems = (id: Number) => {
    let url = '/BulkOrder/GetItems';
    let params = { id: id };
    return Ky.Get<Array<Sales.BulkOrderItemDto>>(url, { params, showLoading: true });
  };
  //批量订单项Sku列表
  static getSkuInfos = (id: Number) => {
    let url = '/BulkOrder/GetSkuInfos';
    let params = { id: id };
    return Ky.Get<Array<Sales.BulkOrderItemSkuInfoDto>>(url, { params, showLoading: true });
  };
  //批量订单详情
  static detail = (id?: Number, number?: string) => {
    let url = '/BulkOrder/Detail';
    let params = { id, number };
    return Ky.Get<Sales.BulkOrderDto>(url, { params, showLoading: true });
  };
  //批量订单添加
  static add = (data: Sales.BulkOrderDto) => {
    let url = '/BulkOrder/Add';
    return Ky.Post<Sales.BulkOrderDto>(url, data, { showLoading: true });
  };
  //批量订单修改
  static modify = (data: Sales.BulkOrderDto) => {
    let url = '/BulkOrder/Modify';
    return Ky.Put<Sales.BulkOrderDto>(url, data, { showLoading: true });
  };
  //批量订单取消
  static cancel = (ids: Array<number>, remark: string) => {
    let url = '/BulkOrder/Cancel';
    const params = { ids, remark };
    return Ky.Put<string>(url, undefined, { params });
  };
  //批量订单完成
  static finish = (ids: Array<number>) => {
    let url = '/BulkOrder/Finish';
    const params = { ids };
    return Ky.Put<string>(url, undefined, { params });
  };
  //批量订单自动分配
  static automaticAssign = (ids: Array<number>) => {
    let url = '/BulkOrder/AutomaticAssign';
    const params = { ids };
    return Ky.Put<string>(url, undefined, { params });
  };
  //批量订单全订购
  static allCustomized = (ids: Array<number>) => {
    let url = '/BulkOrder/AllCustomized';
    const params = { ids };
    return Ky.Put<string>(url, undefined, { params });
  };
  //批量订单通过
  static pass = (ids: Array<number>) => {
    let url = '/BulkOrder/Pass';
    const params = { ids };
    return Ky.Put<string>(url, undefined, { params });
  };
  //批量订单退回
  static unPass = (ids: Array<number>) => {
    let url = '/BulkOrder/UnPass';
    const params = { ids };
    return Ky.Put<string>(url, undefined, { params });
  };
  //订单文件导入
  static import = (productType: string, file: File) => {
    let url = '/BulkOrder/Import';
    let data = { productType, file };
    return Ky.Upload<Array<Base.OperationResultDto>>(url, data);
  };
  static exportRangeTemplate = async (id: number) => {
    let url = '/BulkOrder/ExportRangeTemplate';
    const params = { id };
    return Ky.Download(url, undefined, { params });
  };
  //导出出库单
  static exportPickingBill = async (id: number) => {
    let url = '/BulkOrder/ExportPickingBill';
    let params = { id };
    return Ky.Blob(url, undefined, { params, showLoading: true });
  };
  //批量订单保存
  static batchModify = (params: Sales.BatchModifyBulkOrder) => {
    let url = '/BulkOrder/BatchModify';
    return Ky.Put(url, undefined, { params, showLoading: true });
  };
  //批量更新创建时间
  static batchModifyCreationTime = (ids: Array<number>, creationTime: Date) => {
    let url = '/BulkOrder/BatchModifyCreationTime';
    const params = { ids, creationTime };
    return Ky.Put(url, undefined, { params, showLoading: true });
  };
  //批量更新销售镜种
  static batchModifySalesLens = (ids: Array<number>) => {
    let url = '/BulkOrder/BatchModifySalesLens';
    const params = { ids };
    return Ky.Put(url, undefined, { params, showLoading: true });
  };
  //导出yjjdk
  static exportYjjdk = (ids: Array<number>, type: string) => {
    let url = '/BulkOrder/ExportYjjdk';
    const params = { ids, type };
    return Ky.Download(url, undefined, { params });
  };
  //生成出库批次
  static generateLeaveStockBatch = (data: Sales.GenerateBatchFromBulkOrder) => {
    let url = '/BulkOrder/GenerateLeaveStockBatch';
    return Ky.Post(url, data);
  };
  //生成采购批次
  static generatePurchaseBatch = (data: Sales.GenerateBatchFromBulkOrder) => {
    let url = '/BulkOrder/GeneratePurchaseBatch';
    return Ky.Post(url, data);
  };
}
