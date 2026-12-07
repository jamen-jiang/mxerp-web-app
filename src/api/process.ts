import Alova from '@/alova';

/**
 * @description 工序接口
 */
export default class ProcessApi {
  static getBasicProcesses() {
    let url = '/Process/GetBasicProcesses';
    return Alova.Get<Array<BasicData.ProcessDto>>(url);
  }
  //工序视图
  static query = (params: BasicData.ProcessRequest) => {
    let url = '/Process/Query';
    return Alova.Get<Base.PagedResultDto<BasicData.ProcessDto>>(url, { params, showLoading: true });
  };
  //工序详情
  static detail = (id: Number) => {
    let url = '/Process/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.ProcessDto>(url, { params, showLoading: true });
  };
  //工序添加
  static add = (data: BasicData.ProcessDto) => {
    let url = '/Process/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //工序修改
  static modify = (data: BasicData.ProcessDto) => {
    let url = '/Process/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //工序删除
  static remove = (ids: Array<Number>) => {
    let url = '/Process/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //工序导入
  static import = (file: File) => {
    let url = '/Process/Import';
    let data = { file };
    return Alova.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //工序导入模版导出
  static exportTemplate = () => {
    let url = '/Process/ExportTemplate';
    return Alova.Download(url, undefined);
  };
}
