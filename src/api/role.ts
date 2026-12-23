import Ky from '@/ky';

/**
 * @description 角色接口
 */
export default class RoleApi {
  static getBasicRoles = () => {
    let url = '/Role/GetBasicRoles';
    return Ky.get<Array<System.RoleDto>>(url);
  };
  //角色视图
  static query = (params: System.RoleRequest) => {
    let url = '/Role/Query';
    return Ky.get<Base.PagedResultDto<System.RoleDto>>(url, { params, showLoading: true });
  };
  //角色详情
  static detail = (id: Number) => {
    let url = '/Role/Detail';
    let params = { id: id };
    return Ky.get<System.RoleDto>(url, { params, showLoading: true });
  };
  //角色添加
  static add = (data: System.RoleDto) => {
    let url = '/Role/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //角色修改
  static modify = (data: System.RoleDto) => {
    let url = '/Role/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //角色删除
  static remove = (ids: Array<Number>) => {
    let url = '/Role/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  };
}
