import Ky from '@/ky';

/**
 * @description 发票接口
 */
export default class InvoiceApi {
  //发票视图
  static query = (params: Finance.InvoiceRequest) => {
    let url = '/Invoice/Query';
    return Ky.get<Base.PagedResultDto<Finance.InvoiceDto>>(url, { params, showLoading: true });
  };
  //发票项列表
  static invoiceItems = (id: Number) => {
    let url = '/Invoice/InvoiceItems';
    let params = { id: id };
    return Ky.get<Array<Finance.InvoiceItemDto>>(url, { params, showLoading: true });
  };
  //发票详情
  static detail = (id: Number) => {
    let url = '/Invoice/Detail';
    let params = { id: id };
    return Ky.get<Finance.InvoiceDto>(url, { params, showLoading: true });
  };
  //发票修改
  static modify = (data: Finance.InvoiceDto) => {
    let url = '/Invoice/Modify';
    return Ky.put(url, data, { showLoading: true });
  };
  //导出发票
  static exportBill = async (ids: Array<Number>, isShowTitle: boolean) => {
    let url = '/Invoice/ExportBill';
    const data = { ids, isShowTitle };
    return Ky.blob(url, data, { showLoading: true });
  };
  //导出发票
  static exportBillExcelReport = async (ids: Array<Number>, isShowTitle: boolean) => {
    let url = '/Invoice/ExportBillExcelReport';
    const data = { ids, isShowTitle };
    return Ky.download(url, data);
  };
  //导出对账单
  static exportStatementBill = async (month: string, parentCustomerCode: string, isShowTitle: boolean) => {
    let url = '/Invoice/ExportStatementBill';
    let data = { month, parentCustomerCode, isShowTitle };
    return Ky.blob(url, data, { showLoading: true });
  };
  //导出对账单
  static exportStatementBillExcelReport = async (month: string, parentCustomerCode: string, isShowTitle: boolean) => {
    let url = '/Invoice/ExportStatementBillExcelReport';
    let data = { month, parentCustomerCode, isShowTitle };
    return Ky.download(url, data);
  };
}
