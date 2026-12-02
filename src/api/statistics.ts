import Alova from '@/alova';

/**
 * @description 统计接口
 */
export default class StatisticsApi {
  //获取各类型订单的数量
  static getEveryOrderCount = () => {
    let url = '/Statistics/GetEveryOrderCount';
    return Alova.Get<Array<Statistics.EveryOrderCountResponse>>(url);
  };
  //获取成品库存分布情况
  static getEndProductStock = () => {
    let url = '/Statistics/GetEndProductStock';
    return Alova.Get<Array<Statistics.EveryDayStockResponse>>(url);
  };
  //获取半成品库存分布情况
  static getSemiProductStock = () => {
    let url = '/Statistics/GetSemiProductStock';
    return Alova.Get<Array<Statistics.EveryDayStockResponse>>(url);
  };
  //获取批量订单来单量
  static getBulkOrderEveryDayQty = () => {
    let url = '/Statistics/GetBulkOrderEveryDayQty';
    return Alova.Get<Array<Statistics.EveryDayOrderQtyResponse>>(url);
  };
  //获取散镜订单来单量
  static getRetailOrderEveryDayQty = () => {
    let url = '/Statistics/GetRetailOrderEveryDayQty';
    return Alova.Get<Array<Statistics.EveryDayOrderQtyResponse>>(url);
  };
}
