import Ky from '@/ky';

/**
 * @description 单位接口
 */
export default class UnitApi {
  //获取单位列表基础数据
  static getBasicUnits = () => {
    let url = '/Unit/GetBasicUnits';
    return Ky.get(url);
  };
  //单位视图
  static query = (params: BasicData.UnitRequest) => {
    let url = '/Unit/Query';
    return Ky.get<Base.PagedResultDto<BasicData.UnitDto>>(url, { params, showLoading: true });
  };
  //单位详情
  static detail = (id: Number) => {
    let url = '/Unit/Detail';
    let params = { id: id };
    return Ky.get<BasicData.UnitDto>(url, { params, showLoading: true });
  };
  //单位添加
  static add = (data: BasicData.UnitDto) => {
    let url = '/Unit/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //单位修改
  static modify = (data: BasicData.UnitDto) => {
    let url = '/Unit/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //单位删除
  static remove = (ids: Array<Number>) => {
    let url = '/Unit/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  };
}
