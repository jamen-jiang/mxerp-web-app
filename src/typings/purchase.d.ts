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
    skuItems?: string | null;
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
    auditLogs?: Array<LogCenter.AuditLogDto>;
  }
  interface PurchaseBatchItemDto extends Base.SalesSpu, Base.CustomerSpu, Base.Brand, Base.SkuInfoDto {
    id?: number | null;
    purchaseBatchId?: number | null;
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
    customerSpuCode: string | null;
    customerSpuBagNumber: string | null;
    spuId: number | null;
    supplierId: number | null;
    warehouseId: number | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    status: string;
  }
  interface PurchaseBatchItemExpandedDto extends Base.AuditedEntityDto {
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
    companyId?: number | null;
    companyCode?: string | null;
    companyName?: string | null;
    storeId?: number | null;
    storeCode?: string | null;
    storeName?: string | null;
    customerGroupId?: number | null;
    customerGroupCode?: string | null;
    customerGroupName?: string | null;
    status?: string | null;
    remark?: string | null;
    finisherId?: number | null;
    finisher?: string | null;
    finishedTime?: Date | null;
    cancelerId?: number | null;
    canceler?: string | null;
    canceledTime?: Date | null;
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
    spuId?: number | null;
    spuCode?: string | null;
    spuName?: string | null;
    spuDescription?: string | null;
    supplierId?: number | null;
    supplierCode?: string | null;
    supplierName?: string | null;
    warehouseId?: number | null;
    warehouseCode?: string | null;
    warehouseName?: string | null;
    qty?: number | null;
    purchaseQty?: number | null;
    leaveStockQty?: number | null;
    oweQty?: number | null;
    pendingLeaveStockQty?: number | null;
    canLeaveStockQty?: number | null;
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
