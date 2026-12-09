declare namespace Finance {
  interface InvoiceRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    number: string | null;
    leaveWarehouseOrderNumber: string | null;
    parentCustomerCode: string | null;
    customerCode: string | null;
    consignee: string | null;
    consignCompany: string | null;
    consignAreaCode: string | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    isPrinted: boolean | null;
  }
  interface InvoiceDto extends Base.AuditedEntityDto, Base.Customer, Base.ParentCustomer, Base.CustomerAddress {
    productType?: string | null;
    number?: string | null;
    statementNumber?: string | null;
    leaveWarehouseOrderId?: number | null;
    leaveWarehouseOrderNumber?: string | null;
    qty?: number | null;
    money?: number | null;
    isPrinted?: boolean;
    printerId?: number | null;
    printer?: string | null;
    printedTime?: Date | null;
    invoiceItems?: Array<InvoiceItemDto>;
  }
  interface InvoiceItemDto extends InvoiceDto, Base.BusinessOrder, Base.Currency {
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
  interface InvoiceItemRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    number: string | null;
    leaveWarehouseOrderNumber: string | null;
    parentCustomerCode: string | null;
    customerCode: string | null;
    consignee: string | null;
    consignCompany: string | null;
    consignAreaCode: string | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    isPrinted: boolean | null;
  }
}
