import Ky from '@/ky';

/**
 * @description 错误事件配置接口
 */
export default class ErrorEventApi {
  //错误事件配置视图
  static query = (params: Base.PagedResultRequestDto) => {
    let url = '/ErrorEvent/Query';
    return Ky.get<Base.PagedResultDto<Event.ErrorEventDto>>(url, { params, showLoading: true });
  };
  //错误事件配置详情
  static detail = (id: Number) => {
    let url = '/ErrorEvent/Detail';
    let params = { id: id };
    return Ky.get<Event.ErrorEventDto>(url, { params, showLoading: true });
  };
  //错误事件配置添加
  static add = (data: Event.ErrorEventDto) => {
    let url = '/ErrorEvent/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //错误事件配置修改
  static modify = (data: Event.ErrorEventDto) => {
    let url = '/ErrorEvent/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //错误事件配置删除
  static remove = (ids: Array<Number>) => {
    let url = '/ErrorEvent/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  };
}
