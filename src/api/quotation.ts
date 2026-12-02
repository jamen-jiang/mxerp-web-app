import Alova from '@/alova';

/**
 * @description 报价接口
 */
export default class QuotationApi {
  //报价视图
  static query = (params: Quotation.QuotationRequest) => {
    let url = '/Quotation/Query';
    return Alova.Get<Base.PageResponse<Quotation.QuotationResponse>>(url, { params, showLoading: true });
  };
  //导出
  static export = (data: Quotation.QuotationRequest) => {
    let url = '/Quotation/Export';
    return Alova.Download(url, data);
  };
}
