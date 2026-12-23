import Ky from '@/ky';

/**
 * @description 供应商接口
 */
export default class SupplierApi {
  //获取供应商列表基础数据
  static getBasicSuppliers = () => {
    let url = '/Supplier/GetBasicSuppliers';
    return Ky.get<Array<BasicData.SupplierDto>>(url);
  };
  //供应商视图
  static query = (params: BasicData.SupplierRequest) => {
    let url = '/Supplier/Query';
    return Ky.get<Base.PagedResultDto<BasicData.SupplierDto>>(url, { params, showLoading: true });
  };
  //供应商详情
  static detail = (id: Number) => {
    let url = '/Supplier/Detail';
    let params = { id: id };
    return Ky.get<BasicData.SupplierDto>(url, { params, showLoading: true });
  };
  //供应商添加
  static add = (data: BasicData.SupplierDto) => {
    let url = '/Supplier/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //供应商修改
  static modify = (data: BasicData.SupplierDto) => {
    let url = '/Supplier/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //供应商删除
  static remove = (ids: Array<Number>) => {
    let url = '/Supplier/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  };
  //供应商导入
  static import = (file: File) => {
    let url = '/Supplier/Import';
    let data = { file };
    return Ky.upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //供应商导入模版导出
  static exportTemplate = () => {
    let url = '/Supplier/ExportTemplate';
    return Ky.download(url, undefined);
  };
}
