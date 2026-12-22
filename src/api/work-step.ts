import Ky from '@/ky';

/**
 * @description 工作步骤接口
 */
export default class WorkStepApi {
  static getBasicWorkSteps() {
    let url = '/WorkStep/GetBasicWorkSteps';
    return Ky.Get<Array<BasicData.WorkStepDto>>(url);
  }
  //工作步骤视图
  static query = (params: BasicData.WorkStepRequest) => {
    let url = '/WorkStep/Query';
    return Ky.Get<Base.PagedResultDto<BasicData.WorkStepDto>>(url, { params, showLoading: true });
  };
  //工作步骤详情
  static detail = (id: Number) => {
    let url = '/WorkStep/Detail';
    let params = { id: id };
    return Ky.Get<BasicData.WorkStepDto>(url, { params, showLoading: true });
  };
  //工作步骤添加
  static add = (data: BasicData.WorkStepDto) => {
    let url = '/WorkStep/Add';
    return Ky.Post(url, data, { showLoading: true });
  };
  //工作步骤修改
  static modify = (data: BasicData.WorkStepDto) => {
    let url = '/WorkStep/Modify';
    return Ky.Put(url, data, { showLoading: true });
  };
  //工作步骤删除
  static remove = (ids: Array<Number>) => {
    let url = '/WorkStep/Remove';
    const params = { ids };
    return Ky.Delete(url, undefined, { params, showLoading: true });
  };
}
