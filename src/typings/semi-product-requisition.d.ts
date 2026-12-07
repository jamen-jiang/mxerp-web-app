declare namespace SemiProductRequisition {
  interface Request extends Base.PagedResultRequestDto {
    number?: string | null;
    salesForecastId?: number | null;
    salesForecastNumber?: string | null;
    customerId?: number | null;
    applicant?: string | null;
    applicationRegion?: string | null;
    storageRegion?: string | null;
    status?: string;
    requestDeliveryDateStart?: string | null;
    requestDeliveryDateEnd?: string | null;
    createdOnStart?: string | null;
    createdOnEnd?: string | null;
  }

  interface ItemDto extends Base.EntityDto {
    semiFinishCode?: string | null;
    diameter?: number | null;
    base?: number | null;
    supplierId?: number | null;
    supplierCode?: string | null;
    supplierName?: string | null;
    forecast?: number | null;
    requisitionNumber?: string | null;
    price?: number | null;
  }

  interface Dto extends Base.AuditedEntityDto {
    number?: string | null;
    salesForecastId?: number | null;
    salesForecastNumber?: string | null;
    customerId?: number | null;
    customerCode?: string | null;
    customerName?: string | null;
    applicant?: string | null;
    applicationRegion?: string | null;
    storageRegion?: string | null;
    requestDeliveryDate?: string | null;
    applicationReason?: string | null;
    remark?: string | null;
    status?: string | null;
    totalForecast?: number | null;
    itemCount?: number | null;
    items?: ItemDto[];
  }

  interface SaveItemDto {
    semiFinishCode: string;
    diameter: number;
    base: number;
    supplierId: number | null;
    forecast: number;
    requisitionNumber: string;
    price: number;
  }

  interface SaveDto {
    id?: number | null;
    number?: string | null;
    salesForecastId: number | null;
    applicant: string | null;
    applicationRegion: string | null;
    storageRegion: string | null;
    requestDeliveryDate: string | null;
    applicationReason?: string | null;
    remark?: string | null;
    items: SaveItemDto[];
  }
}
