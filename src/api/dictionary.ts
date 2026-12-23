import Ky from '@/ky';

/**
 * @description 字典接口
 */
export default class DictionaryApi {
  //字典页面
  static query = (params: BasicData.DictionaryRequest) => {
    let url = '/Dictionary/Query';
    return Ky.get<Base.PagedResultDto<BasicData.DictionaryDto>>(url, { params, showLoading: true });
  };
  //字典详情
  static detail = (id: Number) => {
    let url = '/Dictionary/Detail';
    let params = { id: id };
    return Ky.get<BasicData.DictionaryDto>(url, { params, showLoading: true });
  };
  //字典添加
  static add = (data: BasicData.DictionaryDto) => {
    let url = '/Dictionary/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //字典修改
  static modify = (data: BasicData.DictionaryDto) => {
    let url = '/Dictionary/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //字典删除
  static remove = (ids: Array<Number>) => {
    let url = '/Dictionary/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  };
  static getComboBoxs = () => {
    let url = '/Dictionary/GetComboBoxs';
    return Ky.get<Array<Base.ComboBox>>(url);
  };
}
