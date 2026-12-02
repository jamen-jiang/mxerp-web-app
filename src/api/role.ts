import Alova from '@/alova';

/**
 * @description 角色接口
 */
export default class RoleApi {
  static getBasicRoles = () => {
    let url = '/Role/GetBasicRoles';
    return Alova.Get<Array<System.RoleResponse>>(url);
  };
  //角色视图
  static query = (params: System.RoleRequest) => {
    let url = '/Role/Query';
    return Alova.Get<Base.PageResponse<System.RoleResponse>>(url, { params, showLoading: true });
  };
  //角色详情
  static detail = (id: Number) => {
    let url = '/Role/Detail';
    let params = { id: id };
    return Alova.Get<System.RoleResponse>(url, { params, showLoading: true });
  };
  //角色添加
  static add = (data: System.RoleResponse) => {
    let url = '/Role/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //角色修改
  static modify = (data: System.RoleResponse) => {
    let url = '/Role/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //角色删除
  static remove = (ids: Array<Number>) => {
    let url = '/Role/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
}
