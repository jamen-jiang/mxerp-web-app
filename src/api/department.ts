import Ky from '@/ky';

/**
 * @description 部门接口
 */
export default class DepartmentApi {
  //获取部门基础数据
  static getBasicDepartments = () => {
    let url = '/Department/GetBasicDepartments';
    return Ky.get<Array<System.DepartmentDto>>(url);
  };
  //部门视图
  static query = (params: System.DepartmentRequest) => {
    let url = '/Department/Query';
    return Ky.get<Array<System.DepartmentDto>>(url, { params, showLoading: true });
  };
  //部门详情
  static detail = (id: Number) => {
    let url = '/Department/Detail';
    let params = { id: id };
    return Ky.get<System.DepartmentDto>(url, { params, showLoading: true });
  };
  //部门添加
  static add = (data: System.DepartmentDto) => {
    let url = '/Department/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //部门修改
  static modify = (data: System.DepartmentDto) => {
    let url = '/Department/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //部门删除
  static remove = (id: Number) => {
    let url = '/Department/Remove';
    let params = { id: id };
    return Ky.delete(url, undefined, { params });
  };
  //部门导入
  static import = (file: File) => {
    let url = '/Department/Import';
    let data = { file };
    return Ky.upload(url, data, { showLoading: true });
  };
  //部门导入模版导出
  static exportTemplate = () => {
    let url = '/Department/ExportTemplate';
    return Ky.download(url, undefined);
  };
}
