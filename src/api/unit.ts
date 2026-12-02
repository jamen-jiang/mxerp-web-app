import Alova from '@/alova';

/**
 * @description 单位接口
 */
export default class UnitApi {
  //获取单位列表基础数据
  static getBasicUnits = () => {
    let url = '/Unit/GetBasicUnits';
    return Alova.Get(url);
  };
  //单位视图
  static query = (params: BasicData.UnitRequest) => {
    let url = '/Unit/Query';
    return Alova.Get<Base.PageResponse<BasicData.UnitResponse>>(url, { params, showLoading: true });
  };
  //单位详情
  static detail = (id: Number) => {
    let url = '/Unit/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.UnitResponse>(url, { params, showLoading: true });
  };
  //单位添加
  static add = (data: BasicData.UnitResponse) => {
    let url = '/Unit/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //单位修改
  static modify = (data: BasicData.UnitResponse) => {
    let url = '/Unit/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //单位删除
  static remove = (ids: Array<Number>) => {
    let url = '/Unit/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
}
