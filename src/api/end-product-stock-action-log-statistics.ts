import Alova from '@/alova';

/**
 * @description 成品出入库记录统计接口
 */
export default class EndProductStockActionLogStatisticsApi {
  //成品出入库记录统计视图
  static query = (params: Report.EndProductStockActionLogStatisticsRequest) => {
    let url = '/EndProductStockActionLogStatistics/Query';
    return Alova.Get(url, { params, showLoading: true });
  };
  //获取SkuInfos
  static getSkuInfos = (params: Report.EndProductStockActionLogStatisticsRequest) => {
    let url = '/EndProductStockActionLogStatistics/GetSkuInfos';
    return Alova.Get<Array<Base.SkuInfoResponse>>(url, { params, showLoading: true });
  };
  //导出
  static exportFixedEndProductStockActionLogStatistics = (data: Report.EndProductStockActionLogStatisticsRequest) => {
    let url = '/EndProductStockActionLogStatistics/ExportFixedEndProductStockActionLogStatistics';
    return Alova.Download(url, data);
  };
}
