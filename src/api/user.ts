import Alova from '@/alova';

/**
 * @description 用户接口
 */
export default class UserApi {
  //用户视图
  static query = (params: System.UserRequest) => {
    let url = '/User/Query';
    return Alova.Get<Base.PageResponse<System.UserResponse>>(url, { params, showLoading: true });
  };
  //用户详情
  static detail = (id: Number) => {
    let url = '/User/Detail';
    let params = { id: id };
    return Alova.Get<System.UserResponse>(url, { params, showLoading: true });
  };
  //用户添加
  static add = (data: System.UserResponse) => {
    let url = '/User/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //用户修改
  static modify = (data: System.UserResponse) => {
    let url = '/User/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //用户删除
  static remove = (ids: Array<Number>) => {
    let url = '/User/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //获取当前登录用户详情
  static getCurrentUser = () => {
    let url = '/User/GetCurrentUser';
    return Alova.Get<System.UserResponse>(url);
  };
}
