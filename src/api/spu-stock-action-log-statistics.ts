import Alova from '@/alova';

/**
 * @description 产品出入库记录统计报表接口
 */
export default class SpuStockActionLogStatisticstApi {
  //产品出入库统计视图
  static query = (params: Report.SpuStockActionLogStatisticsRequest) => {
    let url = '/SpuStockActionLogStatistics/Query';
    return Alova.Get(url, { params, showLoading: true });
  };
  //获取Ranges
  static getSkuInfos = (params: Report.SpuStockActionLogStatisticsRequest) => {
    let url = '/SpuStockActionLogStatistics/GetSkuInfos';
    return Alova.Get<Array<Base.SkuInfoResponse>>(url, { params, showLoading: true });
  };
  //导出明细
  static exportDetail = (data: Report.SpuStockActionLogStatisticsRequest) => {
    let url = '/SpuStockActionLogStatistics/ExportDetail';
    return Alova.Download(url, data);
  };
}
