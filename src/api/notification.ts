import Ky from '@/ky';

/**
 * @description 通知接口
 */
export default class NotificationApi {
  //通知视图
  static orderQuery = (params: MessageCenter.OrderNotificationRequest) => {
    let url = '/Notification/OrderQuery';
    return Ky.Get<Base.PagedResultDto<MessageCenter.NotificationDto>>(url, { params, showLoading: true });
  };
  //前10条通知
  static queryTopFew = (number: number = 10) => {
    let url = '/Notification/QueryTopFew';
    let params = { number: number };
    return Ky.Get<MessageCenter.TopFewNotificationDto>(url, { params, showLoading: true });
  };
  //通知详情
  static detail = (id: Number) => {
    let url = '/Notification/Detail';
    let params = { id: id };
    return Ky.Get<MessageCenter.NotificationDto>(url, { params, showLoading: true });
  };
  //设置已读
  static read = (ids: Array<Number>) => {
    let url = '/Notification/Read';
    let params = { ids };
    return Ky.Put(url, undefined, { params, showLoading: true });
  };
  //通知删除
  static remove = (ids: Array<Number>) => {
    let url = '/Notification/Remove';
    const params = { ids };
    return Ky.Delete(url, undefined, { params, showLoading: true });
  };
  //通知详情
  static sendMessage = (id: Number, message: string) => {
    let url = '/Notification/SendMessage';
    let params = { id: id, message };
    return Ky.Get(url, { params, showLoading: true });
  };
}
