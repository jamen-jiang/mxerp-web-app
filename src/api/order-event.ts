import Ky from '@/ky';

/**
 * @description 订单事件配置接口
 */
export default class OrderEventApi {
  //订单事件配置视图
  static query = (params: Base.PagedResultRequestDto) => {
    let url = '/OrderEvent/Query';
    return Ky.get<Base.PagedResultDto<Event.OrderEventDto>>(url, { params, showLoading: true });
  };
  //订单事件配置详情
  static detail = (id: Number) => {
    let url = '/OrderEvent/Detail';
    let params = { id: id };
    return Ky.get<Event.OrderEventDto>(url, { params, showLoading: true });
  };
  //订单事件配置添加
  static add = (data: Event.OrderEventDto) => {
    let url = '/OrderEvent/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //订单事件配置修改
  static modify = (data: Event.OrderEventDto) => {
    let url = '/OrderEvent/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //订单事件配置删除
  static remove = (ids: Array<Number>) => {
    let url = '/OrderEvent/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  };
}
