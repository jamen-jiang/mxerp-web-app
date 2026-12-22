import Ky from '@/ky';

/**
 * @description 邮件接口
 */
export default class EmailApi {
  //邮件视图
  static query = (params: MessageCenter.EmailRequest) => {
    let url = '/Email/Query';
    return Ky.Get<Base.PagedResultDto<MessageCenter.EmailDto>>(url, { params, showLoading: true });
  };
  //邮件详情
  static detail = (id: Number) => {
    let url = '/Email/Detail';
    let params = { id: id };
    return Ky.Get<MessageCenter.EmailDto>(url, { params, showLoading: true });
  };
  //邮件保存
  static save = (data: MessageCenter.EmailDto) => {
    let url = '/Email/Save';
    return Ky.Put(url, data, { showLoading: true });
  };
  //重发邮件
  static resend = (ids: Array<Number>) => {
    let url = '/Email/Resend';
    const params = { ids };
    return Ky.Put(url, undefined, { params, showLoading: true });
  };
  //邮件删除
  static remove = (ids: Array<Number>) => {
    let url = '/Email/Remove';
    const params = { ids };
    return Ky.Delete(url, undefined, { params, showLoading: true });
  };
}
