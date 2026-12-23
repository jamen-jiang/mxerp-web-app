import Ky from '@/ky';

/**
 * @description 工作接口
 */
export default class WorkApi {
  //分页查询
  static query = (params: Work.WorkRequest) => {
    let url = '/Work/Query';
    return Ky.get<Base.PagedResultDto<Work.WorkDto>>(url, { params, showLoading: true });
  };
  //处理
  static handle = (workflowId: string, status: string, remark?: string) => {
    let url = '/Work/Handle';
    const params = { workflowId, status, remark };
    return Ky.put(url, undefined, { params });
  };
  //终止
  static terminate = (id: number) => {
    let url = '/Work/Terminate';
    const params = { id };
    return Ky.put<Base.PagedResultDto<Work.WorkDto>>(url, undefined, { params, showLoading: true });
  };
}
