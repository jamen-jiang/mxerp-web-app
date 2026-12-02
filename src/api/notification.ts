import Alova from '@/alova';

/**
 * @description 通知接口
 */
export default class NotificationApi {
  //通知视图
  static orderQuery = (params: MessageCenter.OrderNotificationRequest) => {
    let url = '/Notification/OrderQuery';
    return Alova.Get<Base.PageResponse<MessageCenter.NotificationResponse>>(url, { params, showLoading: true });
  };
  //前10条通知
  static queryTopFew = (number: number = 10) => {
    let url = '/Notification/QueryTopFew';
    let params = { number: number };
    return Alova.Get<MessageCenter.TopFewNotificationResponse>(url, { params, showLoading: true });
  };
  //通知详情
  static detail = (id: Number) => {
    let url = '/Notification/Detail';
    let params = { id: id };
    return Alova.Get<MessageCenter.NotificationResponse>(url, { params, showLoading: true });
  };
  //设置已读
  static read = (ids: Array<Number>) => {
    let url = '/Notification/Read';
    let params = { ids };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //通知删除
  static remove = (ids: Array<Number>) => {
    let url = '/Notification/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //通知详情
  static sendMessage = (id: Number, message: string) => {
    let url = '/Notification/SendMessage';
    let params = { id: id, message };
    return Alova.Get(url, { params, showLoading: true });
  };
}
