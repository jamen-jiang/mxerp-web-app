import Alova from '@/alova';

/**
 * @description 工作接口
 */
export default class WorkApi {
  //分页查询
  static query = (params: Work.WorkRequest) => {
    let url = '/Work/Query';
    return Alova.Get<Base.PageResponse<Work.WorkResponse>>(url, { params, showLoading: true });
  };
  //处理
  static handle = (workflowId: string, status: string, remark?: string) => {
    let url = '/Work/Handle';
    const params = { workflowId, status, remark };
    return Alova.Put(url, undefined, { params });
  };
  //终止
  static terminate = (id: number) => {
    let url = '/Work/Terminate';
    const params = { id };
    return Alova.Put<Base.PageResponse<Work.WorkResponse>>(url, undefined, { params, showLoading: true });
  };
}
