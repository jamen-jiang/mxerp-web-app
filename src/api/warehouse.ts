import Ky from '@/ky';

/**
 * @description 仓库接口
 */
export default class WarehouseApi {
  //获取仓库列表基础数据
  static getBasicWarehouses = () => {
    let url = '/Warehouse/GetBasicWarehouses';
    return Ky.Get(url);
  };
  //仓库视图
  static query = (params: BasicData.WarehouseRequest) => {
    let url = '/Warehouse/Query';
    return Ky.Get<Base.PagedResultDto<BasicData.WarehouseDto>>(url, { params, showLoading: true });
  };
  //仓库详情
  static detail = (id: Number) => {
    let url = '/Warehouse/Detail';
    let params = { id: id };
    return Ky.Get<BasicData.WarehouseDto>(url, { params, showLoading: true });
  };
  //仓库添加
  static add = (data: BasicData.WarehouseDto) => {
    let url = '/Warehouse/Add';
    return Ky.Post(url, data, { showLoading: true });
  };
  //仓库修改
  static modify = (data: BasicData.WarehouseDto) => {
    let url = '/Warehouse/Modify';
    return Ky.Put(url, data, { showLoading: true });
  };
  //设置默认仓库
  static setDefault = (id: Number) => {
    let url = '/Warehouse/SetDefault';
    const params = { id };
    return Ky.Put(url, undefined, { params, showLoading: true });
  };
  //仓库删除
  static remove = (ids: Array<Number>) => {
    let url = '/Warehouse/Remove';
    const params = { ids };
    return Ky.Delete(url, undefined, { params, showLoading: true });
  };
  //仓库导入
  static import = (file: File) => {
    let url = '/Warehouse/Import';
    let data = { file };
    return Ky.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //仓库导入模版导出
  static exportTemplate = () => {
    let url = '/Warehouse/ExportTemplate';
    return Ky.Download(url, undefined);
  };
}
