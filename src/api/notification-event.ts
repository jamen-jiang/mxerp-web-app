import Alova from '@/alova';

/**
 * @description 通知事件配置接口
 */
export default class NotificationEventApi {
  //通知事件配置视图
  static query = (params: Base.PageRequest) => {
    let url = '/NotificationEvent/Query';
    return Alova.Get<Base.PageResponse<Event.NotificationEventResponse>>(url, { params, showLoading: true });
  };
  //通知事件配置详情
  static detail = (id: Number) => {
    let url = '/NotificationEvent/Detail';
    let params = { id: id };
    return Alova.Get<Event.NotificationEventResponse>(url, { params, showLoading: true });
  };
  //通知事件配置添加
  static add = (data: Event.NotificationEventResponse) => {
    let url = '/NotificationEvent/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //通知事件配置修改
  static modify = (data: Event.NotificationEventResponse) => {
    let url = '/NotificationEvent/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //通知事件配置删除
  static remove = (ids: Array<Number>) => {
    let url = '/NotificationEvent/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
}
