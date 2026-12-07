import Alova from '@/alova';

/**
 * @description 供应商接口
 */
export default class SupplierApi {
  //获取供应商列表基础数据
  static getBasicSuppliers = () => {
    let url = '/Supplier/GetBasicSuppliers';
    return Alova.Get<Array<BasicData.SupplierDto>>(url);
  };
  //供应商视图
  static query = (params: BasicData.SupplierRequest) => {
    let url = '/Supplier/Query';
    return Alova.Get<Base.PagedResultDto<BasicData.SupplierDto>>(url, { params, showLoading: true });
  };
  //供应商详情
  static detail = (id: Number) => {
    let url = '/Supplier/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.SupplierDto>(url, { params, showLoading: true });
  };
  //供应商添加
  static add = (data: BasicData.SupplierDto) => {
    let url = '/Supplier/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //供应商修改
  static modify = (data: BasicData.SupplierDto) => {
    let url = '/Supplier/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //供应商删除
  static remove = (ids: Array<Number>) => {
    let url = '/Supplier/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //供应商导入
  static import = (file: File) => {
    let url = '/Supplier/Import';
    let data = { file };
    return Alova.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //供应商导入模版导出
  static exportTemplate = () => {
    let url = '/Supplier/ExportTemplate';
    return Alova.Download(url, undefined);
  };
}
