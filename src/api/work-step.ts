import Alova from '@/alova';

/**
 * @description 工作步骤接口
 */
export default class WorkStepApi {
  static getBasicWorkSteps() {
    let url = '/WorkStep/GetBasicWorkSteps';
    return Alova.Get<Array<BasicData.WorkStepDto>>(url);
  }
  //工作步骤视图
  static query = (params: BasicData.WorkStepRequest) => {
    let url = '/WorkStep/Query';
    return Alova.Get<Base.PagedResultDto<BasicData.WorkStepDto>>(url, { params, showLoading: true });
  };
  //工作步骤详情
  static detail = (id: Number) => {
    let url = '/WorkStep/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.WorkStepDto>(url, { params, showLoading: true });
  };
  //工作步骤添加
  static add = (data: BasicData.WorkStepDto) => {
    let url = '/WorkStep/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //工作步骤修改
  static modify = (data: BasicData.WorkStepDto) => {
    let url = '/WorkStep/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //工作步骤删除
  static remove = (ids: Array<Number>) => {
    let url = '/WorkStep/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
}
