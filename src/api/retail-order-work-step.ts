import Alova from '@/alova';

/**
 * @description 散镜订单工作步骤接口
 */
export default class RetailOrderWorkStepApi {
  static getBasicRetailOrderWorkSteps() {
    let url = '/RetailOrderWorkStep/GetBasicRetailOrderWorkSteps';
    return Alova.Get<Array<BasicData.RetailOrderWorkStepResponse>>(url);
  }
  //散镜订单工作步骤视图
  static query = (params: BasicData.RetailOrderWorkStepRequest) => {
    let url = '/RetailOrderWorkStep/Query';
    return Alova.Get<Base.PageResponse<BasicData.RetailOrderWorkStepResponse>>(url, { params, showLoading: true });
  };
  //散镜订单工作步骤详情
  static detail = (id: Number) => {
    let url = '/RetailOrderWorkStep/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.RetailOrderWorkStepResponse>(url, { params, showLoading: true });
  };
  //散镜订单工作步骤添加
  static add = (data: BasicData.RetailOrderWorkStepResponse) => {
    let url = '/RetailOrderWorkStep/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //散镜订单工作步骤修改
  static modify = (data: BasicData.RetailOrderWorkStepResponse) => {
    let url = '/RetailOrderWorkStep/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //散镜订单工作步骤删除
  static remove = (ids: Array<Number>) => {
    let url = '/RetailOrderWorkStep/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
}
