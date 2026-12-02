declare namespace Finance {
  interface InvoiceRequest extends Base.PageRequest {
    productType: string | null;
    number: string | null;
    leaveWarehouseOrderNumber: string | null;
    parentCustomerCode: string | null;
    customerCode: string | null;
    consignee: string | null;
    consignCompany: string | null;
    consignAreaCode: string | null;
    createdByName: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
    isPrinted: boolean | null;
  }
  interface InvoiceResponse extends Base.Response, Base.Customer, Base.ParentCustomer, Base.CustomerAddress {
    productType?: string | null;
    number?: string | null;
    statementNumber?: string | null;
    leaveWarehouseOrderId?: number | null;
    leaveWarehouseOrderNumber?: string | null;
    qty?: number | null;
    money?: number | null;
    isPrinted?: boolean;
    printedBy?: number | null;
    printedByName?: string | null;
    printedOn?: Date | null;
    invoiceItems?: Array<InvoiceItemResponse>;
  }
  interface InvoiceItemResponse extends InvoiceResponse, Base.BusinessOrder, Base.Currency {
    invoiceId?: number | null;
    leaveWarehouseOrderItemId?: number | null;
    leaveStockOrderId?: number | null;
    leaveStockOrderNumber?: string | null;
    salesCustomerCode?: string | null;
    salesCode?: string | null;
    productCode?: string | null;
    productName?: string | null;
    price?: number | null;
  }
  interface InvoiceItemRequest extends Base.PageRequest {
    productType: string | null;
    number: string | null;
    leaveWarehouseOrderNumber: string | null;
    parentCustomerCode: string | null;
    customerCode: string | null;
    consignee: string | null;
    consignCompany: string | null;
    consignAreaCode: string | null;
    createdByName: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
    isPrinted: boolean | null;
  }
}
