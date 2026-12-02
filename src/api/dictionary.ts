import Alova from '@/alova';

/**
 * @description 字典接口
 */
export default class DictionaryApi {
  //字典页面
  static query = (params: BasicData.DictionaryRequest) => {
    let url = '/Dictionary/Query';
    return Alova.Get<Base.PageResponse<BasicData.DictionaryResponse>>(url, { params, showLoading: true });
  };
  //字典详情
  static detail = (id: Number) => {
    let url = '/Dictionary/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.DictionaryResponse>(url, { params, showLoading: true });
  };
  //字典添加
  static add = (data: BasicData.DictionaryResponse) => {
    let url = '/Dictionary/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //字典修改
  static modify = (data: BasicData.DictionaryResponse) => {
    let url = '/Dictionary/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //字典删除
  static remove = (ids: Array<Number>) => {
    let url = '/Dictionary/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  static getComboBoxs = () => {
    let url = '/Dictionary/GetComboBoxs';
    return Alova.Get<Array<Base.ComboBox>>(url);
  };
}
