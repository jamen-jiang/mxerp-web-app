import Alova from '@/alova';

/**
 * @description 应用接口
 */
export default class AppApi {
  static getBasicApps = async () => {
    let url = '/App/GetBasicApps';
    return Alova.Get<Array<System.AppResponse>>(url);
  };
  //应用窗体
  static query = async () => {
    let url = '/App/Query';
    return Alova.Get<Array<System.AppResponse>>(url, { showLoading: true });
  };
  //应用详情
  static detail = async (id: Number) => {
    let url = '/App/Detail';
    let params = { id: id };
    return Alova.Get<System.AppResponse>(url, { params, showLoading: true });
  };
  //应用添加
  static add = async (data: System.AppResponse) => {
    let url = '/App/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //应用修改
  static modify = async (data: System.AppResponse) => {
    let url = '/App/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //应用删除
  static remove = (id: Number) => {
    let url = '/App/Remove';
    let params = { id: id };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  static getCurrentUserPermission() {
    let url = '/App/GetCurrentUserPermission';
    return Alova.Get<System.CurrentUserPermissionResponse>(url);
  }
}
