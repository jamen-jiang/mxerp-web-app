import Alova from '@/alova';

/** 成品备货申请接口 */
export default class EndProductRequisitionApi {
  // 成品备货申请视图
  static query = (params: Distribution.EndProductRequisitionRequest) => {
    const url = '/EndProductRequisition/Query';
    return Alova.Get<Base.PagedResultDto<Distribution.EndProductRequisitionDto>>(url, { params, showLoading: true });
  };
  // 成品备货申请详情
  static detail = (id: number) => {
    const url = '/EndProductRequisition/Detail';
    return Alova.Get<Distribution.EndProductRequisitionDto>(url, { params: { id }, showLoading: true });
  };
  // 成品备货申请添加
  static add = (data: Distribution.EndProductRequisitionDto) => {
    const url = '/EndProductRequisition/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  // 成品备货申请修改
  static modify = (data: Distribution.EndProductRequisitionDto) => {
    const url = '/EndProductRequisition/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  // 成品备货申请提交
  static submit = (ids: Array<number>) => {
    const url = '/EndProductRequisition/Submit';
    return Alova.Put(url, undefined, { params: { ids } });
  };
  // 成品备货申请取消
  static cancel = (ids: Array<number>) => {
    const url = '/EndProductRequisition/Cancel';
    return Alova.Put(url, undefined, { params: { ids } });
  };
  // 成品备货申请删除
  static remove = (ids: Array<number>) => {
    const url = '/EndProductRequisition/Remove';
    return Alova.Delete(url, undefined, { params: { ids } });
  };
}
