declare namespace Purchase {
  interface PurchaseOrderRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    number: string | null;
    serialNumber: string | null;
    relationType: string | null;
    companyId: number | null;
    supplierId: number | null;
    spuId: number | null;
    warehouseId: number | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    status: string;
  }
  interface PurchaseOrderDto extends Base.AuditedEntityDto, Base.Supplier {
    productType?: string | null;
    number?: string | null;
    serialNumber?: string | null;
    relationType?: string | null;
    relationNumber?: string | null;
    companyId?: number | null;
    companyCode?: string | null;
    companyName?: string | null;
    positionId?: number | null;
    positionCategory?: string | null;
    positionCode?: string | null;
    qty?: number | null;
    enterStockQty?: number | null;
    oweQty?: number | null;
    money?: number | null;
    payMode?: string | null;
    deliveryMode?: string | null;
    deliveryOn?: Date | null;
    deliveryer?: string | null;
    deliveryerTelephone?: string | null;
    deliveryArea?: string | null;
    deliveryAddress?: string | null;
    status?: string;
    purpose?: string | null;
    remark?: string | null;
    skuInfos: Array<PurchaseOrderItemDto>;
    auditLogs?: Array<LogCenter.AuditLogDto>;
  }
  interface PurchaseOrderItemDto extends Base.SkuInfoDto {
    id?: number | null;
    purchaseOrderId?: number | null;
    discount?: number | null;
    money?: number | null;
  }
  interface PurchaseBatchRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    number: string | null;
    purchaseOrderNumber: string | null;
    relationType: string | null;
    relationId: number | null;
    relationItemId: number | null;
    relationNumber: string | null;
    relationCustomerOrderNumber: string | null;
    relationCustomerPONumber: string | null;
    relationOrderRef: string | null;
    storeId: number | null;
    customerGroupId: number | null;
    salesSpuCode: string | null;
    spuId: number | null;
    supplierId: string | null;
    warehouseId: number | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    status: string;
  }
  interface PurchaseBatchDto extends Base.AuditedEntityDto, Base.Relation, Base.Store, Base.CustomerGroup, Base.Company, Base.SalesSpu {
    productType?: string | null;
    number?: string | null;
    purchaseOrderNumber?: string | null;
    departmentId?: number | null;
    departmentCode?: string | null;
    departmentName?: string | null;
    qty?: number | null;
    purchaseQty?: number | null;
    leaveStockQty?: number | null;
    oweQty?: number | null;
    pendingLeaveStockQty?: number | null;
    canLeaveStockQty?: number | null;
    status?: string;
    finishedTime?: Date | null;
    remark?: string | null;
    skuInfos: Array<PurchaseBatchItemDto>;
    purchaseBatchSpus?: Array<PurchaseBatchSpuDto>;
    auditLogs?: Array<LogCenter.AuditLogDto>;
  }
  interface PurchaseBatchItemDto extends Base.SalesSpu, Base.CustomerSpu, Base.Brand, Base.SkuInfoDto {
    id?: number | null;
    purchaseBatchId?: number | null;
  }
  interface PurchaseBatchSpuDto {
    purchaseBatchId: number;
    salesSpuId?: number | null;
    salesSpuCode?: string | null;
    salesSpuName?: string | null;
    salesSpuDescription?: string | null;
    customerSpuId?: number | null;
    customerSpuCode?: string | null;
    customerSpuBagNumber?: string | null;
    brandId?: number | null;
    brandCode?: string | null;
    brandName?: string | null;
    skuId: number;
    spuId: number;
    spuCode: string;
    spuName: string;
    spuDescription: string;
    supplierId?: number | null;
    supplierCode: string;
    supplierOldCode?: string | null;
    supplierName: string;
    warehouseId: number;
    warehouseCode: string;
    warehouseName: string;
    qty: number;
    purchaseQty: number;
    leaveStockQty: number;
  }
  interface PurchaseBatchItemQueryRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    number: string | null;
    purchaseOrderNumber: string | null;
    relationType: string | null;
    relationId: number | null;
    relationItemId: number | null;
    relationNumber: string | null;
    relationCustomerOrderNumber: string | null;
    relationCustomerPONumber: string | null;
    relationOrderRef: string | null;
    departmentId: number | null;
    companyId: number | null;
    storeId: number | null;
    customerGroupId: number | null;
    salesSpuCode: string | null;
    spuId: number | null;
    supplierId: number | null;
    warehouseId: number | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    status: string;
  }
  interface PurchaseBatchItemExpandedDto
    extends Base.AuditedEntityDto,
      Base.Relation,
      Base.Store,
      Base.CustomerGroup,
      Base.Company,
      Base.SalesSpu,
      Base.CustomerSpu,
      Base.Brand,
      Base.Spu,
      Base.Supplier,
      Base.Warehouse {
    uniqueKey?: string | null;
    purchaseBatchId?: number | null;
    productType?: string | null;
    number?: string | null;
    purchaseOrderNumber?: string | null;
    purchasePlanId?: number | null;
    relationType?: string | null;
    relationId?: number | null;
    relationItemId?: number | null;
    relationNumber?: string | null;
    relationCustomerOrderNumber?: string | null;
    relationCustomerPONumber?: string | null;
    relationOrderRef?: string | null;
    departmentId?: number | null;
    departmentCode?: string | null;
    departmentName?: string | null;
    qty?: number | null;
    purchaseQty?: number | null;
    leaveStockQty?: number | null;
    oweQty?: number | null;
    pendingLeaveStockQty?: number | null;
    canLeaveStockQty?: number | null;
    status?: string | null;
    finishedTime?: Date | null;
    remark?: string | null;
  }
  interface GenerateLeaveStockBatchFromPurchaseBatch {
    purchaseBatchId?: number | null;
    remark?: string | null;
    skuInfos: Array<Base.SkuInfoDto>;
  }
  interface GeneratePurchaseOrderFromBatchs {
    companyId?: number | null;
    positionId?: number | null;
    deliveryOn?: Date | null;
    deliveryer?: string | null;
    deliveryerTelephone?: string | null;
    deliveryArea?: string | null;
    deliveryAddress?: string | null;
    remark?: string | null;
    items: Array<GeneratePurchaseOrderFromBatch>;
  }
  interface GeneratePurchaseOrderFromBatch {
    purchaseBatchId?: number | null;
    skuInfos?: Array<PurchaseOrderItemDto>;
  }
  interface PurchasePlanDto extends Base.AuditedEntityDto, Base.Relation, Base.Store, Base.CustomerGroup, Base.Company, Base.SalesSpu {
    productType?: string | null;
    departmentId?: number | null;
    departmentCode?: string | null;
    departmentName?: string | null;
    qty?: number | null;
    purchaseQty?: number | null;
    status?: string;
    remark?: string | null;
    skuInfos: Array<PurchasePlanItemDto>;
  }
  interface PurchasePlanItemDto extends Base.SalesSpu, Base.CustomerSpu, Base.Brand, Base.SkuInfoDto {
    id?: number | null;
    purchasePlanId?: number | null;
  }
}
