import Alova from '@/alova';

/**
 * @description 属性接口
 */
export default class AttributeApi {
  //获取属性列表基础数据
  static getBasicAttributes = () => {
    let url = '/Attribute/GetBasicAttributes';
    return Alova.Get(url);
  };
  //属性视图
  static query = (params: BasicData.AttributeRequest) => {
    let url = '/Attribute/Query';
    return Alova.Get<Base.PageResponse<BasicData.AttributeResponse>>(url, { params, showLoading: true });
  };
  //属性详情
  static detail = (id: Number) => {
    let url = '/Attribute/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.AttributeResponse>(url, { params, showLoading: true });
  };
  //属性添加
  static add = (data: BasicData.AttributeResponse) => {
    let url = '/Attribute/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //属性修改
  static modify = (data: BasicData.AttributeResponse) => {
    let url = '/Attribute/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //属性删除
  static remove = (ids: Array<Number>) => {
    let url = '/Attribute/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
}
