import Ky from '@/ky';

/**
 * @description 工序接口
 */
export default class ProcessApi {
  static getBasicProcesses() {
    let url = '/Process/GetBasicProcesses';
    return Ky.Get<Array<BasicData.ProcessDto>>(url);
  }
  //工序视图
  static query = (params: BasicData.ProcessRequest) => {
    let url = '/Process/Query';
    return Ky.Get<Base.PagedResultDto<BasicData.ProcessDto>>(url, { params, showLoading: true });
  };
  //工序详情
  static detail = (id: Number) => {
    let url = '/Process/Detail';
    let params = { id: id };
    return Ky.Get<BasicData.ProcessDto>(url, { params, showLoading: true });
  };
  //工序添加
  static add = (data: BasicData.ProcessDto) => {
    let url = '/Process/Add';
    return Ky.Post(url, data, { showLoading: true });
  };
  //工序修改
  static modify = (data: BasicData.ProcessDto) => {
    let url = '/Process/Modify';
    return Ky.Put(url, data, { showLoading: true });
  };
  //工序删除
  static remove = (ids: Array<Number>) => {
    let url = '/Process/Remove';
    const params = { ids };
    return Ky.Delete(url, undefined, { params, showLoading: true });
  };
  //工序导入
  static import = (file: File) => {
    let url = '/Process/Import';
    let data = { file };
    return Ky.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //工序导入模版导出
  static exportTemplate = () => {
    let url = '/Process/ExportTemplate';
    return Ky.Download(url, undefined);
  };
}
