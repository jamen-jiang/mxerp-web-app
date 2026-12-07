import Alova from '@/alova';

/**
 * @description 快递单接口
 */
export default class ExpressOrderApi {
  //快递单视图
  static query = (params: Warehouse.ExpressOrderRequest) => {
    let url = '/ExpressOrder/Query';
    return Alova.Get<Base.PagedResultDto<Warehouse.ExpressOrderDto>>(url, { params, showLoading: true });
  };
  //快递单详情
  static detail = (id: Number) => {
    let url = '/ExpressOrder/Detail';
    let params = { id: id };
    return Alova.Get<Warehouse.ExpressOrderDto>(url, { params, showLoading: true });
  };
  //快递单添加
  static add = (data: Warehouse.ExpressOrderDto) => {
    let url = '/ExpressOrder/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  //快递单修改
  static modify = (data: Warehouse.ExpressOrderDto) => {
    let url = '/ExpressOrder/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //快递单删除
  static remove = (ids: Array<Number>) => {
    let url = '/ExpressOrder/Remove';
    const params = { ids };
    return Alova.Delete(url, undefined, { params, showLoading: true });
  };
  //快递单导入
  static import = (file: File) => {
    let url = '/ExpressOrder/Import';
    let data = { file };
    return Alova.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //快递单项导入
  static importItem = (file: File) => {
    let url = '/ExpressOrder/ImportItem';
    let data = { file };
    return Alova.Upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
}
