import Ky from '@/ky';

/**
 * @description 订单跟踪接口
 */
export default class ExternalRetailOrderTrackingApi {
  //订单跟踪页面
  static query = (params: PMC.ExternalRetailOrderTrackingRequest) => {
    let url = '/ExternalRetailOrderTracking/Query';
    return Ky.Get<Base.PagedResultDto<PMC.ExternalRetailOrderTrackingDto>>(url, { params, showLoading: true });
  };
  static input = (data: PMC.AddExternalRetailOrderTrackingRequest) => {
    let url = '/ExternalRetailOrderTracking/Add';
    return Ky.Post(url, data);
  };
  //导出
  static export = (data: PMC.ExternalRetailOrderTrackingRequest) => {
    let url = '/ExternalRetailOrderTracking/Export';
    return Ky.Download(url, data);
  };
  //导出
  static lastDateExport = (data: PMC.ExternalRetailOrderTrackingRequest) => {
    let url = '/ExternalRetailOrderTracking/LastDateExport';
    return Ky.Download(url, data);
  };
}
