import Alova from '@/alova';

/**
 * @description 销售产品其他分配项接口
 */
export default class SalesSpuOtherAssignItemApi {
  //销售产品其他分配项视图
  static query = (params: BasicData.SalesSpuOtherAssignItemRequest) => {
    let url = '/SalesSpuOtherAssignItem/Query';
    return Alova.Get<Base.PagedResultDto<BasicData.SalesSpuOtherAssignItemDto>>(url, { params, showLoading: true });
  };
  //销售产品其他分配项详情
  static detail = (id: Number) => {
    let url = '/SalesSpuOtherAssignItem/Detail';
    let params = { id: id };
    return Alova.Get<BasicData.SalesSpuOtherAssignItemDto>(url, { params, showLoading: true });
  };
  //销售产品其他分配项添加
  static add = (data: BasicData.SalesSpuOtherAssignItemDto) => {
    let url = '/SalesSpuOtherAssignItem/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //销售产品其他分配项修改
  static modify = (data: BasicData.SalesSpuOtherAssignItemDto) => {
    let url = '/SalesSpuOtherAssignItem/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //销售产品其他分配项删除
  static remove = (ids: Array<Number>) => {
    let url = '/SalesSpuOtherAssignItem/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //销售产品其他分配项导入
  static import = (file: File) => {
    let url = '/SalesSpuOtherAssignItem/Import';
    let data = { file };
    return Alova.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //销售产品其他分配项导入模版导出
  static exportTemplate = () => {
    let url = '/SalesSpuOtherAssignItem/ExportTemplate';
    return Alova.Download(url, undefined);
  };
}
