import Alova from '@/alova';

/** 半成品申请接口 */
export default class SemiProductRequisitionApi {
  // 半成品申请视图
  static query = (params: SemiProductRequisition.Request) => {
    const url = '/SemiProductRequisition/Query';
    return Alova.Get<Base.PagedResultDto<SemiProductRequisition.Dto>>(url, { params, showLoading: true });
  };
  // 半成品申请详情
  static detail = (id: number) => {
    const url = '/SemiProductRequisition/Detail';
    return Alova.Get<SemiProductRequisition.Dto>(url, { params: { id }, showLoading: true });
  };
  // 半成品申请添加
  static add = (data: SemiProductRequisition.SaveDto) => {
    const url = '/SemiProductRequisition/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  // 半成品申请修改
  static modify = (data: SemiProductRequisition.SaveDto) => {
    const url = '/SemiProductRequisition/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  // 半成品申请提交
  static submit = (ids: Array<number>) => {
    const url = '/SemiProductRequisition/Submit';
    return Alova.Put(url, undefined, { params: { ids } });
  };
  // 半成品申请取消
  static cancel = (ids: Array<number>) => {
    const url = '/SemiProductRequisition/Cancel';
    return Alova.Put(url, undefined, { params: { ids } });
  };
  // 半成品申请删除
  static remove = (ids: Array<number>) => {
    const url = '/SemiProductRequisition/Remove';
    return Alova.Delete(url, undefined, { params: { ids } });
  };
}
