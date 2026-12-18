/// <summary>
/// 铺货(成品备货申请/半成品备货申请/销售预估) 相关类型声明。
/// </summary>
declare namespace Distribution {
  interface EndProductRequisitionRequest extends Base.PagedResultRequestDto {
    number?: string | null;
    customerId?: number | null;
    departmentId?: number | null;
    storageRegion?: string | null;
    status?: string | null;
    deliveryTimeStart?: Date | null;
    deliveryTimeEnd?: Date | null;
    creationTimeStart?: Date | null;
    creationTimeEnd?: Date | null;
  }

  interface EndProductRequisitionItemDto extends Base.EntityDto {
    spuCode?: string | null;
    spuDescription?: string | null;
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

  interface EndProductRequisitionDto extends Base.AuditedEntityDto {
    number?: string | null;
    departmentId?: number | null;
    departmentCode?: string | null;
    departmentNumberCode?: string | null;
    departmentName?: string | null;
    customerId?: number | null;
    customerCode?: string | null;
    customerName?: string | null;
    storageRegion?: string | null;
    applicationReason?: string | null;
    package?: string | null;
    engraving?: string | null;
    deliveryTime?: Date | null;
    launchTime?: Date | null;
    remark?: string | null;
    status?: string | null;
    totalQty?: number | null;
    items?: EndProductRequisitionItemDto[] | null;
  }

  interface SemiProductRequisitionRequest extends Base.PagedResultRequestDto {
    number?: string | null;
    salesForecastId?: number | null;
    salesForecastNumber?: string | null;
    customerId?: number | null;
    applicationDepartmentId?: number | null;
    applicantId?: number | null;
    applicant?: string | null;
    storageRegion?: string | null;
    status?: string | null;
    applicationTimeStart?: Date | null;
    applicationTimeEnd?: Date | null;
    deliveryTimeStart?: Date | null;
    deliveryTimeEnd?: Date | null;
    creationTimeStart?: Date | null;
    creationTimeEnd?: Date | null;
  }

  interface SemiProductRequisitionItemDto extends Base.EntityDto {
    salesCode?: string | null;
    qty?: number | null;
    forecastQty?: number | null;
    skus?: SemiProductRequisitionItemSkuDto[] | null;
  }

  interface SemiProductRequisitionItemSkuDto extends Base.EntityDto {
    spuCode?: string | null;
    spuDescription?: string | null;
    diameter?: number | null;
    base?: number | null;
    add?: number | null;
    eyeType?: string | null;
    supplierId?: number | null;
    supplierCode?: string | null;
    supplierName?: string | null;
    qty?: number | null;
    price?: number | null;
  }

  interface SemiProductRequisitionDto extends Base.AuditedEntityDto {
    number?: string | null;
    salesForecastId?: number | null;
    salesForecastNumber?: string | null;
    customerId?: number | null;
    customerCode?: string | null;
    customerName?: string | null;
    storageRegion?: string | null;
    deliveryTime?: Date | null;
    qty?: number | null;
    forecastQty?: number | null;
    status?: string | null;
    applicationReason?: string | null;
    remark?: string | null;
    applicationDepartmentId?: number | null;
    applicantId?: number | null;
    applicant?: string | null;
    departmentCode?: string | null;
    departmentNumberCode?: string | null;
    departmentName?: string | null;
    applicationTime?: Date | null;
    items?: SemiProductRequisitionItemDto[] | null;
  }

  interface SalesForecastRequest extends Base.PagedResultRequestDto {
    number?: string | null;
    departmentId?: number | null;
    customerId?: number | null;
    projectName?: string | null;
    salesRegion?: string | null;
    status?: string | null;
    salesCode?: string | null;
    launchTimeStart?: Date | null;
    launchTimeEnd?: Date | null;
    creationTimeStart?: Date | null;
    creationTimeEnd?: Date | null;
  }

  interface SalesForecastItemDto extends Base.EntityDto {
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

  interface SalesForecastDto extends Base.AuditedEntityDto {
    number?: string | null;
    departmentId?: number | null;
    departmentCode?: string | null;
    departmentNumberCode?: string | null;
    departmentName?: string | null;
    customerId?: number | null;
    customerCode?: string | null;
    customerName?: string | null;
    projectName?: string | null;
    salesRegion?: string | null;
    launchTime?: Date | null;
    totalQty?: number | null;
    status?: string | null;
    items?: SalesForecastItemDto[] | null;
  }
}
