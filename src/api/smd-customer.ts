import Alova from '@/alova';

/**
 * @description 苏明达客户接口
 */
export default class SMDCustomerApi {
  //苏明达客户视图
  static query = (params: BasicData.SMDCustomerRequest) => {
    let url = '/SMDCustomer/Query';
    return Alova.Get<Base.PageResponse<BasicData.SMDCustomerResponse>>(url, { params, showLoading: true });
  };
  //导出
  static export = (data: BasicData.SMDCustomerRequest) => {
    let url = '/SMDCustomer/Export';
    return Alova.Download(url, data);
  };
  //苏明达客户导入
  static import = (file: File) => {
    let url = '/SMDCustomer/Import';
    let data = { file };
    return Alova.Upload(url, data, { showLoading: true });
  };
}
