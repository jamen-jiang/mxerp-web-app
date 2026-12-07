import Alova from '@/alova';

/** 成品申请接口 */
export default class EndProductRequisitionApi {
  // 成品申请视图
  static query = (params: EndProductRequisition.Request) => {
    const url = '/EndProductRequisition/Query';
    return Alova.Get<Base.PagedResultDto<EndProductRequisition.Dto>>(url, { params, showLoading: true });
  };
  // 成品申请详情
  static detail = (id: number) => {
    const url = '/EndProductRequisition/Detail';
    return Alova.Get<EndProductRequisition.Dto>(url, { params: { id }, showLoading: true });
  };
  // 成品申请添加
  static add = (data: EndProductRequisition.SaveDto) => {
    const url = '/EndProductRequisition/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  // 成品申请修改
  static modify = (data: EndProductRequisition.SaveDto) => {
    const url = '/EndProductRequisition/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  // 成品申请提交
  static submit = (ids: Array<number>) => {
    const url = '/EndProductRequisition/Submit';
    return Alova.Put(url, undefined, { params: { ids } });
  };
  // 成品申请取消
  static cancel = (ids: Array<number>) => {
    const url = '/EndProductRequisition/Cancel';
    return Alova.Put(url, undefined, { params: { ids } });
  };
  // 成品申请删除
  static remove = (ids: Array<number>) => {
    const url = '/EndProductRequisition/Remove';
    return Alova.Delete(url, undefined, { params: { ids } });
  };
}
