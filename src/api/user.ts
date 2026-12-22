import Ky from '@/ky';

/**
 * @description 用户接口
 */
export default class UserApi {
  //用户视图
  static query = (params: System.UserRequest) => {
    let url = '/User/Query';
    return Ky.Get<Base.PagedResultDto<System.UserDto>>(url, { params, showLoading: true });
  };
  //用户详情
  static detail = (id: Number) => {
    let url = '/User/Detail';
    let params = { id: id };
    return Ky.Get<System.UserDto>(url, { params, showLoading: true });
  };
  //用户添加
  static add = (data: System.UserDto) => {
    let url = '/User/Add';
    return Ky.Post(url, data, { showLoading: true });
  };
  //用户修改
  static modify = (data: System.UserDto) => {
    let url = '/User/Modify';
    return Ky.Put(url, data, { showLoading: true });
  };
  //用户删除
  static remove = (ids: Array<Number>) => {
    let url = '/User/Remove';
    const params = { ids };
    return Ky.Delete(url, undefined, { params, showLoading: true });
  };
  //获取当前登录用户详情
  static getCurrentUser = () => {
    let url = '/User/GetCurrentUser';
    return Ky.Get<System.UserDto>(url);
  };
}
