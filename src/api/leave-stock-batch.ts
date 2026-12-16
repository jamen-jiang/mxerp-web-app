import Alova from '@/alova';

/**
 * @description 出库批次接口
 */
export default class LeaveStockBatchApi {
  //出库批次视图
  static query = (params: Warehouse.LeaveStockBatchRequest) => {
    let url = '/LeaveStockBatch/Query';
    return Alova.Get<Base.PagedResultDto<Warehouse.LeaveStockBatchDto>>(url, { params, showLoading: true });
  };
  //出库批次详情
  static detail = (id: Number) => {
    let url = '/LeaveStockBatch/Detail';
    let params = { id: id };
    return Alova.Get<Warehouse.LeaveStockBatchDto>(url, { params, showLoading: true });
  };
  static getByRelation = (relationType: string, relationId: number, relationItemId?: number | null) => {
    let url = '/LeaveStockBatch/GetByRelation';
    let params = { relationType, relationId, relationItemId };
    return Alova.Get<Array<Warehouse.LeaveStockBatchDto>>(url, { params, showLoading: true });
  };
  //出库批次项列表
  static getSkuInfos = (id: Number) => {
    let url = '/LeaveStockBatch/GetSkuInfos';
    let params = { id: id };
    return Alova.Get<Array<Warehouse.LeaveStockBatchItemDto>>(url, { params, showLoading: true });
  };
  //出库批次SPU列表
  static getSpus = (id: Number) => {
    let url = '/LeaveStockBatch/GetSpus';
    let params = { id: id };
    return Alova.Get<Array<Warehouse.LeaveStockBatchSpuDto>>(url, { params, showLoading: true });
  };
  //出库批次取消
  static cancel = (ids: Array<Number>, remark: string) => {
    let url = '/LeaveStockBatch/Cancel';
    const params = { ids, remark };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //出库批次添加跟踪
  static addTracking = (data: Warehouse.AddLeaveStockBatchTrackingRequest) => {
    let url = '/LeaveStockBatch/AddTracking';
    return Alova.Put(url, data);
  };
  //出库批次同步工序列表
  static syncWorkSteps = (ids: Array<number>) => {
    let url = '/LeaveStockBatch/SyncWorkSteps';
    const params = { ids };
    return Alova.Put(url, undefined, { params });
  };
  //导出明细列表
  static exportDetail = (ids: Array<number>, qtyType?: string | null) => {
    let url = '/LeaveStockBatch/ExportDetail';
    const data = { ids, qtyType };
    return Alova.Download(url, data);
  };
  //导出装箱明细
  static exportPackingList = (ids: Array<number>) => {
    let url = '/LeaveStockBatch/ExportPackingList';
    const data = { ids };
    return Alova.Download(url, data);
  };
  //生成出库单
  static generateLeaveStockOrder = (data: Array<Warehouse.GenerateLeaveStockOrderFromBatch>) => {
    let url = '/LeaveStockBatch/GenerateLeaveStockOrder';
    return Alova.Post(url, data, { showLoading: true });
  };
  //生成入库单
  static generateEnterStockOrder = (data: Warehouse.GenerateEnterStockOrderFromBatch) => {
    let url = '/LeaveStockBatch/GenerateEnterStockOrder';
    return Alova.Post(url, data, { showLoading: true });
  };
  //出库批次号生成出库单
  static generateLeaveStockOrderFromNumber = (number: string) => {
    let url = '/LeaveStockBatch/GenerateLeaveStockOrderFromNumber';
    const params = { number };
    return Alova.Get<Warehouse.LeaveStockBatchDto>(url, { params, showLoading: true });
  };
  //散镜订单出库批次生成出库单
  static generateLeaveStockOrderFromRetailOrder = (data: Sales.RetailOrderDto) => {
    let url = '/LeaveStockBatch/GenerateLeaveStockOrderFromRetailOrder';
    return Alova.Put(url, data);
  };
  //导出捡料单
  static exportPickingBill = async (ids: Array<Number>) => {
    let url = '/LeaveStockBatch/ExportPickingBill';
    const data = { ids };
    return Alova.Blob(url, data, { showLoading: true });
  };
  //出库单视图
  static getBills = (data: Warehouse.LeaveStockBatchBillRequest) => {
    let url = '/LeaveStockBatch/GetBills';
    return Alova.Post<Base.PagedResultDto<Warehouse.LeaveStockBatchBillDto>>(url, data, { showLoading: true });
  };
  //出库单视图
  static getBillsByNumber = (number: string) => {
    let url = '/LeaveStockBatch/GetBillsByNumber';
    const params = { number };
    return Alova.Get<Array<Warehouse.LeaveStockBatchBillDto>>(url, { params, showLoading: true });
  };
}
