import Ky from '@/ky';

/**
 * @description 流水号接口
 */
export default class SerialNumberApi {
  //流水号视图
  static query = (params: System.SerialNumberRequest) => {
    let url = '/SerialNumber/Query';
    return Ky.Get<Base.PagedResultDto<System.SerialNumberDto>>(url, { params, showLoading: true });
  };
  //流水号详情
  static detail = (id: Number) => {
    let url = '/SerialNumber/Detail';
    let params = { id: id };
    return Ky.Get<System.SerialNumberDto>(url, { params, showLoading: true });
  };
  //流水号添加
  static add = (data: System.SerialNumberDto) => {
    let url = '/SerialNumber/Add';
    return Ky.Post(url, data, { showLoading: true });
  };
  //流水号修改
  static modify = (data: System.SerialNumberDto) => {
    let url = '/SerialNumber/Modify';
    return Ky.Put(url, data, { showLoading: true });
  };
  //流水号删除
  static remove = (ids: Array<Number>) => {
    let url = '/SerialNumber/Remove';
    const params = { ids };
    return Ky.Delete(url, undefined, { params, showLoading: true });
  };
}
