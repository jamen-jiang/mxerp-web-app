import Ky from '@/ky';

/**
 * @description 任务接口
 */
export default class JobApi {
  //任务视图
  static query = (params: Job.JobRequest) => {
    let url = '/Job/Query';
    return Ky.get<Base.PagedResultDto<Job.JobDto>>(url, { params, showLoading: true });
  };
  //任务详情
  static detail = (id: Number) => {
    let url = '/Job/Detail';
    let params = { id: id };
    return Ky.get<Job.JobDto>(url, { params, showLoading: true });
  };
  //任务添加
  static add = (data: Job.JobDto) => {
    let url = '/Job/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //任务修改
  static modify = (data: Job.JobDto) => {
    let url = '/Job/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //任务删除
  static remove = (ids: Array<Number>) => {
    let url = '/Job/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  };
  //任务开始
  static start = (ids: Array<Number>) => {
    let url = '/Job/Start';
    const params = { ids };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
  //任务停止
  static stop = (ids: Array<Number>) => {
    let url = '/Job/Stop';
    const params = { ids };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
  //任务立即执行
  static execute = (id: Number) => {
    let url = '/Job/Execute';
    const params = { id };
    return Ky.put(url, undefined, { params, showLoading: true });
  };
}
