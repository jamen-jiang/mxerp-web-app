declare namespace Purchase {
  interface PurchaseOrderRequest extends Base.PageRequest {
    productType: string | null;
    number: string | null;
    serialNumber: string | null;
    relationType: string | null;
    companyId: number | null;
    supplierId: number | null;
    spuId: number | null;
    warehouseId: number | null;
    createdByName: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
    status: string;
  }
  interface PurchaseOrderResponse extends Base.Response, Base.Supplier {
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
    skuItems?: string | null;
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
    skuInfos: Array<PurchaseOrderItemResponse>;
    auditLogs?: Array<LogCenter.AuditLogResponse>;
  }
  interface PurchaseOrderItemResponse extends Base.SkuInfoResponse {
    id?: number | null;
    purchaseOrderId?: number | null;
    discount?: number | null;
    money?: number | null;
  }
  interface PurchaseBatchRequest extends Base.PageRequest {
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
    companyId: number | null;
    salesSpuCode: string | null;
    spuId: number | null;
    supplierId: string | null;
    warehouseId: number | null;
    createdByName: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
    status: string;
  }
  interface PurchaseBatchResponse extends Base.Response, Base.Relation, Base.Store, Base.Company, Base.SalesSpu {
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
    remark?: string | null;
    skuInfos: Array<PurchaseBatchItemResponse>;
    auditLogs?: Array<LogCenter.AuditLogResponse>;
  }
  interface PurchaseBatchItemResponse extends Base.SalesSpu, Base.CustomerSpu, Base.Brand, Base.SkuInfoResponse {
    id?: number | null;
    purchaseBatchId?: number | null;
  }
  interface GenerateLeaveStockBatchFromPurchaseBatch {
    purchaseBatchId?: number | null;
    remark?: string | null;
    skuInfos: Array<Base.SkuInfoResponse>;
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
    skuInfos?: Array<PurchaseOrderItemResponse>;
  }
  interface PurchasePlanResponse extends Base.Response, Base.Relation, Base.Store, Base.Company, Base.SalesSpu {
    productType?: string | null;
    departmentId?: number | null;
    departmentCode?: string | null;
    departmentName?: string | null;
    skuItems?: string | null;
    qty?: number | null;
    purchaseQty?: number | null;
    status?: string;
    remark?: string | null;
    skuInfos: Array<PurchasePlanItemResponse>;
  }
  interface PurchasePlanItemResponse extends Base.SalesSpu, Base.CustomerSpu, Base.Brand, Base.SkuInfoResponse {
    id?: number | null;
    purchasePlanId?: number | null;
  }
}
