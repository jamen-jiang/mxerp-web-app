import Alova from '@/alova';

/**
 * @description 流水号接口
 */
export default class SerialNumberApi {
  //流水号视图
  static query = (params: System.SerialNumberRequest) => {
    let url = '/SerialNumber/Query';
    return Alova.Get<Base.PageResponse<System.SerialNumberResponse>>(url, { params, showLoading: true });
  };
  //流水号详情
  static detail = (id: Number) => {
    let url = '/SerialNumber/Detail';
    let params = { id: id };
    return Alova.Get<System.SerialNumberResponse>(url, { params, showLoading: true });
  };
  //流水号添加
  static add = (data: System.SerialNumberResponse) => {
    let url = '/SerialNumber/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //流水号修改
  static modify = (data: System.SerialNumberResponse) => {
    let url = '/SerialNumber/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //流水号删除
  static remove = (ids: Array<Number>) => {
    let url = '/SerialNumber/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
}
