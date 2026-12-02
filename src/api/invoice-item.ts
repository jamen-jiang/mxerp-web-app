import Alova from '@/alova';

/**
 * @description 发票项接口
 */
export default class InvoiceItemApi {
  //发票项视图
  static query = (params: Finance.InvoiceItemRequest) => {
    let url = '/InvoiceItem/Query';
    return Alova.Get<Base.PageResponse<Finance.InvoiceItemResponse>>(url, { params, showLoading: true });
  };
}
