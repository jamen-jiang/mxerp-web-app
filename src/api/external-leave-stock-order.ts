import Ky from '@/ky';

/**
 * @description 外部出库单接口
 */
export default class ExternalLeaveStockOrderApi {
  //外部出库单视图
  static query = (params: PMC.ExternalLeaveStockOrderRequest) => {
    let url = '/ExternalLeaveStockOrder/Query';
    return Ky.get<Base.PagedResultDto<PMC.ExternalLeaveStockOrderDto>>(url, { params, showLoading: true });
  };
  //外部出库单详情
  static detail = (id: Number) => {
    let url = '/ExternalLeaveStockOrder/Detail';
    let params = { id: id };
    return Ky.get<PMC.ExternalLeaveStockOrderDto>(url, { params, showLoading: true });
  };
  //外部出库单添加
  static add = (data: PMC.ExternalLeaveStockOrderDto) => {
    let url = '/ExternalLeaveStockOrder/Add';
    return Ky.post<PMC.ExternalLeaveStockOrderDto>(url, data, { showLoading: true });
  };
  //外部出库单修改
  static modify = (data: PMC.ExternalLeaveStockOrderDto) => {
    let url = '/ExternalLeaveStockOrder/Modify';
    return Ky.put<PMC.ExternalLeaveStockOrderDto>(url, data, { showLoading: true });
  };
  //外部出库单取消
  static cancel = (ids: Array<number>, remark?: string) => {
    let url = '/ExternalLeaveStockOrder/Cancel';
    const params = { ids, remark };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
  //外部出库添加跟踪
  static addTracking = (data: PMC.AddExternalLeaveStockOrderTrackingRequest) => {
    let url = '/ExternalLeaveStockOrder/AddTracking';
    return Ky.put(url, data);
  };
  //外部出库单导入
  static import = (productType: string, file: File) => {
    let url = '/ExternalLeaveStockOrder/Import';
    let data = { productType, file };
    return Ky.upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //外部出库单导入模版导出
  static exportTemplate = () => {
    let url = '/ExternalLeaveStockOrder/ExportTemplate';
    return Ky.download(url, undefined);
  };
  //导出出库单
  static exportBill = async (ids: Array<Number>) => {
    let url = '/ExternalLeaveStockOrder/ExportBill';
    const data = { ids };
    return await Ky.blob(url, data, { showLoading: true });
  };
}
