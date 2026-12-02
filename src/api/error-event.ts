import Alova from '@/alova';

/**
 * @description 错误事件配置接口
 */
export default class ErrorEventApi {
  //错误事件配置视图
  static query = (params: Base.PageRequest) => {
    let url = '/ErrorEvent/Query';
    return Alova.Get<Base.PageResponse<Event.ErrorEventResponse>>(url, { params, showLoading: true });
  };
  //错误事件配置详情
  static detail = (id: Number) => {
    let url = '/ErrorEvent/Detail';
    let params = { id: id };
    return Alova.Get<Event.ErrorEventResponse>(url, { params, showLoading: true });
  };
  //错误事件配置添加
  static add = (data: Event.ErrorEventResponse) => {
    let url = '/ErrorEvent/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //错误事件配置修改
  static modify = (data: Event.ErrorEventResponse) => {
    let url = '/ErrorEvent/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //错误事件配置删除
  static remove = (ids: Array<Number>) => {
    let url = '/ErrorEvent/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
}
