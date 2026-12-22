import Ky from '@/ky';

/**
 * @description 应用接口
 */
export default class AppApi {
  static getBasicApps = async () => {
    let url = '/App/GetBasicApps';
    return Ky.Get<Array<System.AppDto>>(url);
  };
  //应用窗体
  static query = async () => {
    let url = '/App/Query';
    return Ky.Get<Array<System.AppDto>>(url, { showLoading: true });
  };
  //应用详情
  static detail = async (id: Number) => {
    let url = '/App/Detail';
    let params = { id: id };
    return Ky.Get<System.AppDto>(url, { params, showLoading: true });
  };
  //应用添加
  static add = async (data: System.AppDto) => {
    let url = '/App/Add';
    return Ky.Post(url, data, { showLoading: true });
  };
  //应用修改
  static modify = async (data: System.AppDto) => {
    let url = '/App/Modify';
    return Ky.Put(url, data, { showLoading: true });
  };
  //应用删除
  static remove = (id: Number) => {
    let url = '/App/Remove';
    let params = { id: id };
    return Ky.Delete(url, undefined, { params, showLoading: true });
  };
  static getCurrentUserPermission() {
    let url = '/App/GetCurrentUserPermission';
    return Ky.Get<System.CurrentUserPermissionDto>(url);
  }
}
