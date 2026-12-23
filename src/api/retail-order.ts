import Ky from '@/ky';

/** 散镜订单接口 */
export default class RetailOrderApi {
  //出库单视图
  static getBasicRetailOrders = (params: Sales.RetailOrderRequest) => {
    let url = '/RetailOrder/GetBasicRetailOrders';
    return Ky.get<Base.PagedResultDto<Sales.RetailOrderDto>>(url, { params, showLoading: true });
  };
  // 散镜订单视图
  static query = (params: Sales.RetailOrderRequest) => {
    const url = '/RetailOrder/Query';
    return Ky.get<Base.PagedResultDto<Sales.RetailOrderDto>>(url, { params, showLoading: true });
  };
  // 散镜订单详情
  static detail = (id?: number, number?: string) => {
    const url = '/RetailOrder/Detail';
    const params = { id, number };
    return Ky.get<Sales.RetailOrderDto>(url, { params, showLoading: true });
  };
  // 散镜订单添加
  static add = (data: Sales.RetailOrderDto) => {
    const url = '/RetailOrder/Add';
    return Ky.post<Sales.RetailOrderDto>(url, data, { showLoading: true });
  };
  // 散镜订单修改
  static modify = (data: Sales.RetailOrderDto) => {
    const url = '/RetailOrder/Modify';
    return Ky.put<Sales.RetailOrderDto>(url, data, { showLoading: true });
  };
  // 散镜订单审核
  static check = (ids: Array<number>) => {
    const url = '/RetailOrder/Check';
    const params = { ids };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
  // 散镜订单弃审
  static unCheck = (ids: Array<number>, remark: string) => {
    const url = '/RetailOrder/UnCheck';
    const params = { ids, remark };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
  // 散镜订单弃完
  static unFinish = (ids: Array<number>, remark: string) => {
    const url = '/RetailOrder/UnFinish';
    const params = { ids, remark };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
  // 散镜订单取消
  static cancel = (ids: Array<number>, remark: string) => {
    const url = '/RetailOrder/Cancel';
    const params = { ids, remark };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
  // 散镜订单完成
  static finish = (ids: Array<number>) => {
    const url = '/RetailOrder/Finish';
    const params = { ids };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
  //散镜订单添加跟踪
  static addTracking = (data: Sales.AddRetailOrderTrackingRequest) => {
    let url = '/RetailOrder/AddTracking';
    return Ky.put(url, data);
  };
  // 导出
  static exportSimple = (data: Sales.RetailOrderRequest) => {
    const url = '/RetailOrder/ExportSimple';
    return Ky.download(url, data);
  };
  // 导出捡料单
  static exportBill = async (ids: Array<number>, type: string) => {
    const url = '/RetailOrder/ExportBill';
    const data = { ids, type };
    return Ky.blob(url, data, { showLoading: true });
  };
  // 导入
  static import = (file: File) => {
    const url = '/RetailOrder/Import';
    const data = { file };
    return Ky.upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  // 获取可出库的散镜订单
  static getCanLeaveStockByNumber = (number: string) => {
    const url = '/RetailOrder/GetCanLeaveStockByNumber';
    const params = { number };
    return Ky.get<Sales.RetailOrderDto>(url, { params });
  };
  // 导出条码贴纸
  static exportBarCode = async (type: string, number: string) => {
    const url = '/RetailOrder/ExportBarCode';
    const data = { type, number };
    return Ky.blob(url, data, { showLoading: true });
  };
  // 导出质保卡
  static exportWarrantyCard = async (type: string, number: string) => {
    const url = '/RetailOrder/ExportWarrantyCard';
    const data = { type, number };
    return Ky.blob(url, data, { showLoading: true });
  };
  // 导出镜袋
  static exportBag = async (type: string, number: string) => {
    const url = '/RetailOrder/ExportBag';
    const data = { type, number };
    return Ky.blob(url, data, { showLoading: true });
  };
  // 导出镜袋
  static exportRxBag = async (type: string, number: string) => {
    const url = '/RetailOrder/ExportRxBag';
    const data = { type, number };
    return Ky.blob(url, data, { showLoading: true });
  };
  // 导出Yjjdk
  static exportYjjdk = (ids: Array<number>) => {
    const url = '/RetailOrder/ExportYjjdk';
    const data = { ids };
    return Ky.download(url, data);
  };
  // 导出三联发票
  static exportTripleInvoice = async (id: number) => {
    const url = '/RetailOrder/ExportTripleInvoice';
    const params = { id };
    return Ky.blob(url, undefined, { params, showLoading: true });
  };
  // 根据number获取散镜订单
  static getByNumber = (number: string) => {
    const url = '/RetailOrder/GetByNumber';
    const params = { number };
    return Ky.get<Sales.RetailOrderDto>(url, { params, showLoading: true });
  };
  // 批量更新销售镜种
  static batchModifySalesLens = (ids: Array<number>) => {
    const url = '/RetailOrder/BatchModifySalesLens';
    const params = { ids };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
}
