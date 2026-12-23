import Ky from '@/ky';

/**
 * @description 发票项接口
 */
export default class InvoiceItemApi {
  //发票项视图
  static query = (params: Finance.InvoiceItemRequest) => {
    let url = '/InvoiceItem/Query';
    return Ky.get<Base.PagedResultDto<Finance.InvoiceItemDto>>(url, { params, showLoading: true });
  };
}
