import Alova from '@/alova';

/**
 * @description 任务接口
 */
export default class JobApi {
  //任务视图
  static query = (params: Job.JobRequest) => {
    let url = '/Job/Query';
    return Alova.Get<Base.PageResponse<Job.JobResponse>>(url, { params, showLoading: true });
  };
  //任务详情
  static detail = (id: Number) => {
    let url = '/Job/Detail';
    let params = { id: id };
    return Alova.Get<Job.JobResponse>(url, { params, showLoading: true });
  };
  //任务添加
  static add = (data: Job.JobResponse) => {
    let url = '/Job/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //任务修改
  static modify = (data: Job.JobResponse) => {
    let url = '/Job/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //任务删除
  static remove = (ids: Array<Number>) => {
    let url = '/Job/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //任务开始
  static start = (ids: Array<Number>) => {
    let url = '/Job/Start';
    const params = { ids };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //任务停止
  static stop = (ids: Array<Number>) => {
    let url = '/Job/Stop';
    const params = { ids };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  //任务立即执行
  static execute = (id: Number) => {
    let url = '/Job/Execute';
    const params = { id };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
}
