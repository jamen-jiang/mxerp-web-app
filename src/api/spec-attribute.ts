import Ky from '@/ky';

/**
 * @description 属性接口
 */
export default class SpecAttributeApi {
  //获取属性列表基础数据
  static getBasicSpecAttributes = () => {
    let url = '/SpecAttribute/GetBasicSpecAttributes';
    return Ky.get(url);
  };
  //属性视图
  static query = (params: BasicData.SpecAttributeRequest) => {
    let url = '/SpecAttribute/Query';
    return Ky.get<Base.PagedResultDto<BasicData.SpecAttributeDto>>(url, { params, showLoading: true });
  };
  //属性详情
  static detail = (id: Number) => {
    let url = '/SpecAttribute/Detail';
    let params = { id: id };
    return Ky.get<BasicData.SpecAttributeDto>(url, { params, showLoading: true });
  };
  //属性添加
  static add = (data: BasicData.SpecAttributeDto) => {
    let url = '/SpecAttribute/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //属性修改
  static modify = (data: BasicData.SpecAttributeDto) => {
    let url = '/SpecAttribute/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //属性删除
  static remove = (ids: Array<Number>) => {
    let url = '/SpecAttribute/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  };
}
