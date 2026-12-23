import Ky from '@/ky';

/**
 * @description 工艺路线接口
 */
export default class RoutingApi {
  //工艺路线基础资料列表（下拉框用，只返回未停用的）
  static getBasicRoutings = () => {
    let url = '/Routing/GetBasicRoutings';
    return Ky.get<Array<BasicData.RoutingDto>>(url);
  };
  //工艺路线视图
  static query = (params: BasicData.RoutingRequest) => {
    let url = '/Routing/Query';
    return Ky.get<Base.PagedResultDto<BasicData.RoutingDto>>(url, { params, showLoading: true });
  };
  //工艺路线详情
  static detail = (id: Number) => {
    let url = '/Routing/Detail';
    let params = { id: id };
    return Ky.get<BasicData.RoutingDto>(url, { params, showLoading: true });
  };
  //工艺路线工序行列表
  static getSteps = (routingId: Number) => {
    let url = '/Routing/GetSteps';
    let params = { routingId: routingId };
    return Ky.get<Array<BasicData.RoutingStepDto>>(url, { params, showLoading: true });
  };
  //工艺路线添加
  static add = (data: BasicData.RoutingPayload) => {
    let url = '/Routing/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //工艺路线修改
  static modify = (data: BasicData.RoutingPayload) => {
    let url = '/Routing/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //工艺路线工序行同步（整表同步，拖拽排序后一次提交）
  static syncSteps = (id: Number, steps: Array<BasicData.RoutingStepPayload>) => {
    let url = '/Routing/SyncSteps';
    let data = { id, steps };
    return Ky.put(url, data, { showLoading: true });
  };
  //工艺路线删除
  static remove = (ids: Array<Number>) => {
    let url = '/Routing/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  };
  //工艺路线启用
  static enable = (ids: Array<Number>) => {
    let url = '/Routing/Enable';
    const params = { ids };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
  //工艺路线停用
  static disable = (ids: Array<Number>) => {
    let url = '/Routing/Disable';
    const params = { ids };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
}
