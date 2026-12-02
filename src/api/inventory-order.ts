import Alova from '@/alova';

/** 盘点单接口 */
export default class InventoryOrderApi {
  // 盘点单视图
  static query = async (params: Warehouse.InventoryOrderRequest) => {
    const url = '/InventoryOrder/Query';
    return Alova.Get<Base.PageResponse<Warehouse.InventoryOrderResponse>>(url, { params, showLoading: true });
  };
  // 盘点单详情
  static detail = async (id: number) => {
    const url = '/InventoryOrder/Detail';
    const params = { id };
    return Alova.Get<Warehouse.InventoryOrderResponse>(url, { params, showLoading: true });
  };
  //获取产品列表
  static getSkuInfos = (id: Number) => {
    let url = '/InventoryOrder/GetSkuInfos';
    let params = { id: id };
    return Alova.Get<Array<Base.SkuInfoResponse>>(url, { params, showLoading: true });
  };
  // 盘点单添加
  static add = async (data: Warehouse.InventoryOrderResponse) => {
    const url = '/InventoryOrder/Add';
    return Alova.Post(url, data, { showLoading: true });
  };
  // 盘点单修改
  static modify = async (data: Warehouse.InventoryOrderResponse) => {
    const url = '/InventoryOrder/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //盘点单项删除
  static removeItem = (inventoryOrderId: number, ids: Array<number>) => {
    let url = '/InventoryOrder/RemoveItem';
    const params = { inventoryOrderId, ids };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  // 盘点单审核
  static check = async (ids: Array<number>) => {
    const url = '/InventoryOrder/Check';
    const params = { ids };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  // 盘点单弃审
  static unCheck = async (ids: Array<number>, remark: string) => {
    const url = '/InventoryOrder/UnCheck';
    const params = { ids, remark };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  // 盘点单完成
  static finish = async (ids: Array<number>) => {
    const url = '/InventoryOrder/Finish';
    const params = { ids };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
  // 盘点单取消
  static cancel = (ids: Array<number>, remark: string) => {
    const url = '/InventoryOrder/Cancel';
    const params = { ids, remark };
    return Alova.Put(url, undefined, { params, showLoading: true });
  };
}
