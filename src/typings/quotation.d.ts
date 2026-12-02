declare namespace Quotation {
  interface QuotationRequest extends Base.PagedResultRequestDto {
    customerCode: string | null;
    productCode: string | null;
  }
  interface QuotationDto {
    customerCode?: string | null;
    customerName?: string | null;
    productCode?: string | null;
    productName?: string | null;
    purchasePrice?: number | null;
    markUp?: number | null;
    price?: number | null;
  }
}
