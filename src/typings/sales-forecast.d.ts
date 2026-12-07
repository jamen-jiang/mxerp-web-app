declare namespace SalesForecast {
  interface Request extends Base.PagedResultRequestDto {
    number?: string | null;
    customerId?: number | null;
    projectName?: string | null;
    salesRegion?: string | null;
    salesperson?: string | null;
    status?: string;
    salesCode?: string | null;
    launchDateStart?: string | null;
    launchDateEnd?: string | null;
    createdOnStart?: string | null;
    createdOnEnd?: string | null;
  }

  interface ItemDto extends Base.EntityDto {
    salesCode?: string | null;
    salesName?: string | null;
    brandCode?: string | null;
    type?: string | null;
    month1Qty?: number | null;
    month2Qty?: number | null;
    month3Qty?: number | null;
    month4Qty?: number | null;
    month5Qty?: number | null;
    month6Qty?: number | null;
    totalQty?: number | null;
  }

  interface Dto extends Base.AuditedEntityDto {
    number?: string | null;
    launchDate?: string | null;
    customerId?: number | null;
    customerCode?: string | null;
    customerName?: string | null;
    projectName?: string | null;
    salesRegion?: string | null;
    salesperson?: string | null;
    status?: string | null;
    totalQty?: number | null;
    itemCount?: number | null;
    items?: ItemDto[];
  }

  interface SaveItemDto {
    salesCode: string;
    salesName: string;
    brandCode: string;
    type: string;
    month1Qty: number;
    month2Qty: number;
    month3Qty: number;
    month4Qty: number;
    month5Qty: number;
    month6Qty: number;
  }

  interface SaveDto {
    id?: number | null;
    number?: string | null;
    launchDate: string | null;
    customerId: number | null;
    projectName?: string | null;
    salesRegion: string | null;
    salesperson: string | null;
    items: SaveItemDto[];
  }
}
