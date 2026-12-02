import Alova from '@/alova';

/**
 * @description 订单跟踪接口
 */
export default class ExternalRetailOrderTrackingApi {
  //订单跟踪页面
  static query = (params: PMC.ExternalRetailOrderTrackingRequest) => {
    let url = '/ExternalRetailOrderTracking/Query';
    return Alova.Get<Base.PageResponse<PMC.ExternalRetailOrderTrackingResponse>>(url, { params, showLoading: true });
  };
  static input = (data: PMC.AddExternalRetailOrderTrackingRequest) => {
    let url = '/ExternalRetailOrderTracking/Add';
    return Alova.Post(url, data);
  };
  //导出
  static export = (data: PMC.ExternalRetailOrderTrackingRequest) => {
    let url = '/ExternalRetailOrderTracking/Export';
    return Alova.Download(url, data);
  };
  //导出
  static lastDateExport = (data: PMC.ExternalRetailOrderTrackingRequest) => {
    let url = '/ExternalRetailOrderTracking/LastDateExport';
    return Alova.Download(url, data);
  };
}
