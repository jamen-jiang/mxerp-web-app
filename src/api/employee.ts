import Alova from '@/alova';

/**
 * @description 员工接口
 */
export default class EmployeeApi {
  //获取员工列表基础数据
  static getBasicEmployees = () => {
    let url = '/Employee/GetBasicEmployees';
    return Alova.Get<Array<BasicData.EmployeeDto>>(url);
  };
  //员工视图
  static query = (params: BasicData.EmployeeRequest) => {
    let url = '/Employee/Query';
    return Alova.Get<Base.PagedResultDto<BasicData.EmployeeDto>>(url, { params, showLoading: true });
  };
  //员工详情
  static detail = (id: Number) => {
    let url = '/Employee/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.EmployeeDto>(url, { params, showLoading: true });
  };
  //员工添加
  static add = (data: BasicData.EmployeeDto) => {
    let url = '/Employee/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //员工修改
  static modify = (data: BasicData.EmployeeDto) => {
    let url = '/Employee/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //员工删除
  static remove = (ids: Array<Number>) => {
    let url = '/Employee/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //员工导入
  static import = (file: File) => {
    let url = '/Employee/Import';
    let data = { file };
    return Alova.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //员工导入模版导出
  static exportTemplate = () => {
    let url = '/Employee/ExportTemplate';
    return Alova.Download(url, undefined);
  };
}
