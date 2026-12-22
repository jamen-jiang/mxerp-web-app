import Ky from '@/ky';

/**
 * @description 通知事件配置接口
 */
export default class NotificationEventApi {
  //通知事件配置视图
  static query = (params: Base.PagedResultRequestDto) => {
    let url = '/NotificationEvent/Query';
    return Ky.Get<Base.PagedResultDto<Event.NotificationEventDto>>(url, { params, showLoading: true });
  };
  //通知事件配置详情
  static detail = (id: Number) => {
    let url = '/NotificationEvent/Detail';
    let params = { id: id };
    return Ky.Get<Event.NotificationEventDto>(url, { params, showLoading: true });
  };
  //通知事件配置添加
  static add = (data: Event.NotificationEventDto) => {
    let url = '/NotificationEvent/Add';
    return Ky.Post(url, data, { showLoading: true });
  };
  //通知事件配置修改
  static modify = (data: Event.NotificationEventDto) => {
    let url = '/NotificationEvent/Modify';
    return Ky.Put(url, data, { showLoading: true });
  };
  //通知事件配置删除
  static remove = (ids: Array<Number>) => {
    let url = '/NotificationEvent/Remove';
    const params = { ids };
    return Ky.Delete(url, undefined, { params, showLoading: true });
  };
}
