import Alova from '@/alova';

/**
 * @description 发票接口
 */
export default class InvoiceApi {
  //发票视图
  static query = (params: Finance.InvoiceRequest) => {
    let url = '/Invoice/Query';
    return Alova.Get<Base.PageResponse<Finance.InvoiceResponse>>(url, { params, showLoading: true });
  };
  //发票项列表
  static invoiceItems = (id: Number) => {
    let url = '/Invoice/InvoiceItems';
    let params = { id: id };
    return Alova.Get<Array<Finance.InvoiceItemResponse>>(url, { params, showLoading: true });
  };
  //发票详情
  static detail = (id: Number) => {
    let url = '/Invoice/Detail';
    let params = { id: id };
    return Alova.Get<Finance.InvoiceResponse>(url, { params, showLoading: true });
  };
  //发票修改
  static modify = (data: Finance.InvoiceResponse) => {
    let url = '/Invoice/Modify';
    return Alova.Put(url, data, { showLoading: true });
  };
  //导出发票
  static exportBill = async (ids: Array<Number>, isShowTitle: boolean) => {
    let url = '/Invoice/ExportBill';
    const data = { ids, isShowTitle };
    return Alova.Blob(url, data, { showLoading: true });
  };
  //导出发票
  static exportBillExcelReport = async (ids: Array<Number>, isShowTitle: boolean) => {
    let url = '/Invoice/ExportBillExcelReport';
    const data = { ids, isShowTitle };
    return Alova.Download(url, data);
  };
  //导出对账单
  static exportStatementBill = async (month: string, parentCustomerCode: string, isShowTitle: boolean) => {
    let url = '/Invoice/ExportStatementBill';
    let data = { month, parentCustomerCode, isShowTitle };
    return Alova.Blob(url, data, { showLoading: true });
  };
  //导出对账单
  static exportStatementBillExcelReport = async (month: string, parentCustomerCode: string, isShowTitle: boolean) => {
    let url = '/Invoice/ExportStatementBillExcelReport';
    let data = { month, parentCustomerCode, isShowTitle };
    return Alova.Download(url, data);
  };
}
