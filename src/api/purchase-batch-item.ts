import Ky from '@/ky';

/**
 * @description 采购批次项接口
 */
export default class PurchaseBatchItemApi {
  //采购批次项视图
  static query = (params: Purchase.PurchaseBatchItemQueryRequest) => {
    let url = '/PurchaseBatchItem/Query';
    return Ky.get<Base.PagedResultDto<Purchase.PurchaseBatchItemExpandedDto>>(url, { params, showLoading: true });
  };
  //导出明细列表
  static exportDetail = (uniqueKeys: Array<string>, qtyType?: string | null) => {
    let url = '/PurchaseBatchItem/ExportDetail';
    const data = { uniqueKeys, qtyType };
    return Ky.download(url, data);
  };
  //导出明细汇总列表
  static exportDetailSummary = (uniqueKeys: Array<string>, qtyType?: string | null) => {
    let url = '/PurchaseBatchItem/ExportDetailSummary';
    const data = { uniqueKeys, qtyType };
    return Ky.download(url, data);
  };
}
