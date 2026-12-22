import Ky from '@/ky';

/** 盘点单接口 */
export default class InventoryOrderApi {
  // 盘点单视图
  static query = async (params: Warehouse.InventoryOrderRequest) => {
    const url = '/InventoryOrder/Query';
    return Ky.Get<Base.PagedResultDto<Warehouse.InventoryOrderDto>>(url, { params, showLoading: true });
  };
  // 盘点单详情
  static detail = async (id: number) => {
    const url = '/InventoryOrder/Detail';
    const params = { id };
    return Ky.Get<Warehouse.InventoryOrderDto>(url, { params, showLoading: true });
  };
  //获取产品列表
  static getSkuInfos = (id: Number) => {
    let url = '/InventoryOrder/GetSkuInfos';
    let params = { id: id };
    return Ky.Get<Array<Base.SkuInfoDto>>(url, { params, showLoading: true });
  };
  // 盘点单添加
  static add = async (data: Warehouse.InventoryOrderDto) => {
    const url = '/InventoryOrder/Add';
    return Ky.Post(url, data, { showLoading: true });
  };
  // 盘点单修改
  static modify = async (data: Warehouse.InventoryOrderDto) => {
    const url = '/InventoryOrder/Modify';
    return Ky.Put(url, data, { showLoading: true });
  };
  //盘点单项删除
  static removeItem = (inventoryOrderId: number, ids: Array<number>) => {
    let url = '/InventoryOrder/RemoveItem';
    const params = { inventoryOrderId, ids };
    return Ky.Put(url, undefined, { params, showLoading: true });
  };
  // 盘点单审核
  static check = async (ids: Array<number>) => {
    const url = '/InventoryOrder/Check';
    const params = { ids };
    return Ky.Put(url, undefined, { params, showLoading: true });
  };
  // 盘点单弃审
  static unCheck = async (ids: Array<number>, remark: string) => {
    const url = '/InventoryOrder/UnCheck';
    const params = { ids, remark };
    return Ky.Put(url, undefined, { params, showLoading: true });
  };
  // 盘点单完成
  static finish = async (ids: Array<number>) => {
    const url = '/InventoryOrder/Finish';
    const params = { ids };
    return Ky.Put(url, undefined, { params, showLoading: true });
  };
  // 盘点单取消
  static cancel = (ids: Array<number>, remark: string) => {
    const url = '/InventoryOrder/Cancel';
    const params = { ids, remark };
    return Ky.Put(url, undefined, { params, showLoading: true });
  };
}
