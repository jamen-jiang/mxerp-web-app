import Ky from '@/ky';

/**
 * @description 苏明达客户接口
 */
export default class SMDCustomerApi {
  //苏明达客户视图
  static query = (params: BasicData.SMDCustomerRequest) => {
    let url = '/SMDCustomer/Query';
    return Ky.get<Base.PagedResultDto<BasicData.SMDCustomerDto>>(url, { params, showLoading: true });
  };
  //导出
  static export = (data: BasicData.SMDCustomerRequest) => {
    let url = '/SMDCustomer/Export';
    return Ky.download(url, data);
  };
  //苏明达客户导入
  static import = (file: File) => {
    let url = '/SMDCustomer/Import';
    let data = { file };
    return Ky.upload(url, data, { showLoading: true });
  };
}
