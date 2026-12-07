declare namespace EndProductRequisition {
  interface Request extends Base.PagedResultRequestDto {
    number?: string | null;
    customerId?: number | null;
    applicant?: string | null;
    applicationDepartment?: string | null;
    storageRegion?: string | null;
    status?: string;
    requestDeliveryDateStart?: string | null;
    requestDeliveryDateEnd?: string | null;
    createdOnStart?: string | null;
    createdOnEnd?: string | null;
  }

  interface ItemDto extends Base.EntityDto {
    lensCode?: string | null;
    description?: string | null;
    month1Qty?: number | null;
    month2Qty?: number | null;
    month3Qty?: number | null;
    month4Qty?: number | null;
    month5Qty?: number | null;
    month6Qty?: number | null;
    totalQty?: number | null;
    price?: number | null;
    minSph?: number | null;
    maxSph?: number | null;
    minCyl?: number | null;
    maxCyl?: number | null;
  }

  interface Dto extends Base.AuditedEntityDto {
    number?: string | null;
    applicationDepartment?: string | null;
    customerId?: number | null;
    customerCode?: string | null;
    customerName?: string | null;
    applicant?: string | null;
    storageRegion?: string | null;
    applicationReason?: string | null;
    package?: string | null;
    engraving?: string | null;
    requestDeliveryDate?: string | null;
    launchDate?: string | null;
    remark?: string | null;
    status?: string | null;
    totalQty?: number | null;
    itemCount?: number | null;
    items?: ItemDto[];
  }

  interface SaveItemDto {
    lensCode: string;
    description: string;
    month1Qty: number;
    month2Qty: number;
    month3Qty: number;
    month4Qty: number;
    month5Qty: number;
    month6Qty: number;
    price: number;
    minSph: number;
    maxSph: number;
    minCyl: number;
    maxCyl: number;
  }

  interface SaveDto {
    id?: number | null;
    number?: string | null;
    applicationDepartment: string | null;
    customerId: number | null;
    applicant: string | null;
    storageRegion: string | null;
    applicationReason: string | null;
    package: string | null;
    engraving: string | null;
    requestDeliveryDate: string | null;
    launchDate: string | null;
    remark?: string | null;
    items: SaveItemDto[];
  }
}
