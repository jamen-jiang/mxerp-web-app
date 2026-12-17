import Alova from '@/alova';

/** 半成品备货申请接口 */
// oxlint-disable-next-line typescript/no-extraneous-class
export default class SemiProductRequisitionApi {
  // 半成品备货申请视图
  static query = (params: Distribution.SemiProductRequisitionRequest) => {
    const url = '/SemiProductRequisition/Query';
    return Alova.Get<Base.PagedResultDto<Distribution.SemiProductRequisitionDto>>(url, { params, showLoading: true });
  };
  // 半成品备货申请详情
  static detail = (id: number) => {
    const url = '/SemiProductRequisition/Detail';
    return Alova.Get<Distribution.SemiProductRequisitionDto>(url, { params: { id }, showLoading: true });
  };
  // 半成品备货申请添加
  static add = (data: Distribution.SemiProductRequisitionDto) => {
    const url = '/SemiProductRequisition/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  // 半成品备货申请修改
  static modify = (data: Distribution.SemiProductRequisitionDto) => {
    const url = '/SemiProductRequisition/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  // 从销售预测生成半成品铺货(备货申请)
  static generate = (salesForecastId: number) => {
    const url = '/SemiProductRequisition/Generate';
    return Alova.Post<number>(url, undefined, { params: { salesForecastId }, showLoading: true });
  };
  // 半成品备货申请提交
  static submit = (ids: Array<number>) => {
    const url = '/SemiProductRequisition/Submit';
    return Alova.Put(url, undefined, { params: { ids } });
  };
  // 半成品备货申请取消
  static cancel = (ids: Array<number>) => {
    const url = '/SemiProductRequisition/Cancel';
    return Alova.Put(url, undefined, { params: { ids } });
  };
  // 半成品备货申请删除
  static remove = (ids: Array<number>) => {
    const url = '/SemiProductRequisition/Remove';
    return Alova.Delete(url, undefined, { params: { ids } });
  };
}
