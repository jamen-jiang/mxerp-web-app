import Alova from '@/alova';

/**
 * @description 部门接口
 */
export default class DepartmentApi {
  //获取部门基础数据
  static getBasicDepartments = () => {
    let url = '/Department/GetBasicDepartments';
    return Alova.Get<Array<System.DepartmentResponse>>(url);
  };
  //部门视图
  static query = (params: System.DepartmentRequest) => {
    let url = '/Department/Query';
    return Alova.Get<Array<System.DepartmentResponse>>(url, { params, showLoading: true });
  };
  //部门详情
  static detail = (id: Number) => {
    let url = '/Department/Detail';
    let params = { id: id };
    return Alova.Get<System.DepartmentResponse>(url, { params, showLoading: true });
  };
  //部门添加
  static add = (data: System.DepartmentResponse) => {
    let url = '/Department/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //部门修改
  static modify = (data: System.DepartmentResponse) => {
    let url = '/Department/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //部门删除
  static remove = (id: Number) => {
    let url = '/Department/Remove';
    let params = { id: id };
    return Alova.Delete(url, undefined, { params });
  };
  //部门导入
  static import = (file: File) => {
    let url = '/Department/Import';
    let data = { file };
    return Alova.Upload(url, data, { showLoading: true });
  };
  //部门导入模版导出
  static exportTemplate = () => {
    let url = '/Department/ExportTemplate';
    return Alova.Download(url, undefined);
  };
}
