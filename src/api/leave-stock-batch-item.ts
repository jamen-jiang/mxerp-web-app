import Ky from '@/ky';

/**
 * @description 出库批次项接口
 */
export default class LeaveStockBatchItemApi {
  //出库批次项视图
  static query = (params: Warehouse.LeaveStockBatchItemQueryRequest) => {
    let url = '/LeaveStockBatchItem/Query';
    return Ky.get<Base.PagedResultDto<Warehouse.LeaveStockBatchItemExpandedDto>>(url, { params, showLoading: true });
  };
  //按单号查询可开单的出库批次项列表
  static getByNumber = (number: string) => {
    let url = '/LeaveStockBatchItem/GetByNumber';
    const params = { number };
    return Ky.get<Array<Warehouse.LeaveStockBatchItemExpandedDto>>(url, { params, showLoading: true });
  };
  //导出明细
  static exportDetail = (uniqueKeys: Array<string>, qtyType?: string | null) => {
    let url = '/LeaveStockBatchItem/ExportDetail';
    const data = { uniqueKeys, qtyType };
    return Ky.download(url, data);
  };
  //导出装箱明细
  static exportPackingList = (uniqueKeys: Array<string>) => {
    let url = '/LeaveStockBatchItem/ExportPackingList';
    const data = { uniqueKeys };
    return Ky.download(url, data);
  };
}
