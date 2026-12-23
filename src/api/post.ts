import Ky from '@/ky';

/**
 * @description 岗位接口
 */
export default class PostApi {
  //获取岗位列表基础数据
  static getBasicPosts = () => {
    let url = '/Post/GetBasicPosts';
    return Ky.get<Array<System.PostDto>>(url);
  };
  //岗位视图
  static query = (params: System.PostRequest) => {
    let url = '/Post/Query';
    return Ky.get<Base.PagedResultDto<System.PostDto>>(url, { params, showLoading: true });
  };
  //岗位详情
  static detail = (id: Number) => {
    let url = '/Post/Detail';
    let params = { id: id };
    return Ky.get<System.PostDto>(url, { params, showLoading: true });
  };
  //岗位添加
  static add = (data: System.PostDto) => {
    let url = '/Post/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //岗位修改
  static modify = (data: System.PostDto) => {
    let url = '/Post/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //岗位删除
  static remove = (ids: Array<Number>) => {
    let url = '/Post/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  };
}
