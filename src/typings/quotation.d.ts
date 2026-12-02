declare namespace Quotation {
  interface QuotationRequest extends Base.PageRequest {
    customerCode: string | null;
    productCode: string | null;
  }
  interface QuotationResponse {
    customerCode?: string | null;
    customerName?: string | null;
    productCode?: string | null;
    productName?: string | null;
    purchasePrice?: number | null;
    markUp?: number | null;
    price?: number | null;
  }
}
