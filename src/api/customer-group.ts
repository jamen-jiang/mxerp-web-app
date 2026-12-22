import Ky from '@/ky';

/**
 * @description 客户分组接口
 */
export default class CustomerGroupApi {
  //获取客户分组列表基础数据
  static getBasicCustomerGroups = () => {
    let url = '/CustomerGroup/GetBasicCustomerGroups';
    return Ky.Get<Array<BasicData.CustomerGroupDto>>(url);
  };
  //客户分组视图
  static query = (params: BasicData.CustomerGroupRequest) => {
    let url = '/CustomerGroup/Query';
    return Ky.Get<Base.PagedResultDto<BasicData.CustomerGroupDto>>(url, { params, showLoading: true });
  };
  //客户分组详情
  static detail = (id: Number) => {
    let url = '/CustomerGroup/Detail';
    let params = { id: id };
    return Ky.Get<BasicData.CustomerGroupDto>(url, { params, showLoading: true });
  };
  //客户分组添加
  static add = (data: BasicData.CustomerGroupDto) => {
    let url = '/CustomerGroup/Add';
    return Ky.Post(url, data, { showLoading: true });
  };
  //客户分组修改
  static modify = (data: BasicData.CustomerGroupDto) => {
    let url = '/CustomerGroup/Modify';
    return Ky.Put(url, data, { showLoading: true });
  };
  //客户分组删除
  static remove = (ids: Array<Number>) => {
    let url = '/CustomerGroup/Remove';
    const params = { ids };
    return Ky.Delete(url, undefined, { params, showLoading: true });
  };
}
