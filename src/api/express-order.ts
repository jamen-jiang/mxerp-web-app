import Ky from '@/ky';

/**
 * @description 快递单接口
 */
export default class ExpressOrderApi {
  //快递单视图
  static query = (params: Warehouse.ExpressOrderRequest) => {
    let url = '/ExpressOrder/Query';
    return Ky.get<Base.PagedResultDto<Warehouse.ExpressOrderDto>>(url, { params, showLoading: true });
  };
  //快递单详情
  static detail = (id: Number) => {
    let url = '/ExpressOrder/Detail';
    let params = { id: id };
    return Ky.get<Warehouse.ExpressOrderDto>(url, { params, showLoading: true });
  };
  //快递单添加
  static add = (data: Warehouse.ExpressOrderDto) => {
    let url = '/ExpressOrder/Add';
    return Ky.post(url, data, { showLoading: true });
  };
  //快递单修改
  static modify = (data: Warehouse.ExpressOrderDto) => {
    let url = '/ExpressOrder/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //快递单删除
  static remove = (ids: Array<Number>) => {
    let url = '/ExpressOrder/Remove';
    const params = { ids };
    return Ky.delete(url, undefined, { params, showLoading: true });
  };
  //快递单导入
  static import = (file: File) => {
    let url = '/ExpressOrder/Import';
    let data = { file };
    return Ky.upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
  //快递单项导入
  static importItem = (file: File) => {
    let url = '/ExpressOrder/ImportItem';
    let data = { file };
    return Ky.upload<Array<Base.OperationResultDto>>(url, data, { showLoading: true });
  };
}
