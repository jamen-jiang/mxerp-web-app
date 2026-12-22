import Ky from '@/ky';

/**
 * @description 产品出入库记录统计报表接口
 */
export default class SpuStockActionLogStatisticstApi {
  //产品出入库统计视图
  static query = (params: Report.SpuStockActionLogStatisticsRequest) => {
    let url = '/SpuStockActionLogStatistics/Query';
    return Ky.Get(url, { params, showLoading: true });
  };
  //获取Ranges
  static getSkuInfos = (params: Report.SpuStockActionLogStatisticsRequest) => {
    let url = '/SpuStockActionLogStatistics/GetSkuInfos';
    return Ky.Get<Array<Base.SkuInfoDto>>(url, { params, showLoading: true });
  };
  //导出明细
  static exportDetail = (data: Report.SpuStockActionLogStatisticsRequest) => {
    let url = '/SpuStockActionLogStatistics/ExportDetail';
    return Ky.Download(url, data);
  };
}
