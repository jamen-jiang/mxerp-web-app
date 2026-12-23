declare namespace Warehouse {
  interface InventoryOrderRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    number: string | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    status: string;
    spuId: number | null;
    supplierId: string | null;
    warehouseId: number | null;
  }
  interface InventoryOrderDto extends Base.AuditedEntityDto {
    productType?: string | null;
    number?: string | null;
    qty?: number | null;
    profitQty?: number | null;
    lossQty?: number | null;
    status?: string;
    finishedTime?: Date | null;
    remark?: string | null;
    skuInfos: Array<InventoryOrderItemDto>;
    auditLogs?: Array<LogCenter.AuditLogDto>;
  }
  interface InventoryOrderItemDto extends Base.SkuInfoDto {
    id?: number | null;
    inventoryOrderId?: number | null;
  }
  interface SpuStockRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    group: string | null;
    spuId: number | null;
    supplierId: number | null;
    warehouseId: number | null;
    isGreaterThanZero: boolean | null;
    isFreezeQtyGreaterThanZero: boolean | null;
    qtyType?: string | null;
  }
  interface SpuStockDto extends Base.Spu, Base.Supplier, Base.Warehouse {
    productType?: string | null;
    qty?: number | null;
    freezeQty?: number | null;
    actualQty?: number | null;
    upperLimitQty?: number | null;
    lowerLimitQty?: number | null;
    unitCode?: string | null;
  }
  interface StockRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    spuId: number | null;
    supplierId: number | null;
    warehouseId: number | null;
    specAttributes: BasicData.SpecAttributesDto | null;
    isGreaterThanZero: boolean | null;
    isFreezeQtyGreaterThanZero: boolean | null;
  }
  interface StockDto extends Base.AuditedEntityDto, Base.Spu, Base.Supplier, Base.Warehouse {
    productType?: string | null;
    spuId?: number | null;
    skuId?: number | null;
    warehouseId?: number | null;
    qty: number | null;
    freezeQty: number | null;
    actualQty: number | null;
    upperLimitQty: number | null;
    lowerLimitQty: number | null;
    unitCode?: string | null;
    spuAttributes?: Record<string, any>;
    specAttributes?: BasicData.SpecAttributesDto | null;
  }
  interface EnterStockOrderRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    number: string | null;
    relationType: string | null;
    relationNumber: string | null;
    businessType: string | null;
    spuId: number | null;
    supplierId: string | null;
    warehouseId: number | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    status: string;
  }
  interface EnterStockOrderDto extends Base.AuditedEntityDto {
    productType?: string | null;
    number?: string | null;
    relationType?: string | null;
    relationNumber?: string | null;
    businessType?: string | null;
    qty?: number | null;
    reversalQty?: number | null;
    //originalQty?: number | null;
    status?: string;
    finishedTime?: Date | null;
    remark?: string | null;
    skuInfos: Array<EnterStockOrderItemDto>;
    auditLogs?: Array<LogCenter.AuditLogDto>;
  }
  interface EnterStockOrderItemDto extends Base.SkuInfoDto {
    id?: number | null;
    enterStockOrderId?: number | null;
  }
  interface GenerateEnterStockOrderFromPurchaseOrder {
    purchaseOrderId?: number | null;
    skuInfos?: Array<Base.SkuInfoDto>;
  }
  interface GenerateRedEnterStockOrder {
    enterStockOrderId?: number | null;
    remark?: string | null;
    skuInfos?: Array<Base.SkuInfoDto>;
  }
  interface LeaveStockOrderRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    number: string | null;
    relationType: string | null;
    relationNumber: string | null;
    businessType: string | null;
    spuId: number | null;
    supplierId: number | null;
    warehouseId: number | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    finishedOnStart: Date | null;
    finishedOnEnd: Date | null;
    status: string;
  }
  interface LeaveStockOrderDto extends Base.AuditedEntityDto {
    productType?: string | null;
    number?: string | null;
    relationType?: string | null;
    relationNumber?: string | null;
    businessType?: string | null;
    qty?: number | null;
    reversalQty?: number | null;
    status?: string;
    checkedTime?: Date | null;
    finishedTime?: Date | null;
    remark?: string | null;
    skuInfos: Array<LeaveStockOrderItemDto>;
    auditLogs?: Array<LogCenter.AuditLogDto>;
  }
  interface LeaveStockOrderItemDto extends Base.SkuInfoDto {
    id?: number | null;
    leaveStockOrderId?: number | null;
  }
  interface GenerateLeaveStockOrderFromBatch {
    leaveStockBatchId?: number | null;
    skuInfos?: Array<Base.SkuInfoDto>;
  }
  interface GenerateEnterStockOrderFromBatch {
    leaveStockBatchId?: number | null;
    businessType?: string | null;
    remark?: string | null;
    skuInfos?: Array<Base.SkuInfoDto>;
  }
  interface GenerateRedLeaveStockOrder {
    leaveStockOrderId?: number | null;
    remark?: string | null;
    skuInfos?: Array<Base.SkuInfoDto>;
  }
  interface ExportSpuUsageDetailsRequest {
    productType: string | null;
    spuId: number | null;
    warehouseId: string | null;
    year: number | null;
    month: number | null;
    types: Array<string>;
  }
  interface LeaveStockOrderAssignRequest {
    id?: number | null;
    number?: string | null;
    qty?: number | null;
    businessOrderNumber?: string | null;
    businessCustomerOrderNumber?: string | null;
    businessCustomerPONumber?: string | null;
    businessOrderRef?: string | null;
    warehouseCode?: string | null;
  }
  interface SpuStockActionLogRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    stockActionOrderType: string | null;
    stockActionOrderNumber: string | null;
    relationType: string | null;
    businessType: string | null;
    storeId: number | null;
    customerGroupId: number | null;
    spuId: number | null;
    supplierId: number | null;
    warehouseId: string | null;
    creator: string | null;
    finishedTimeStart: Date | null;
    finishedTimeEnd: Date | null;
  }
  interface SpuStockActionLogDto extends Base.EntityDto, Base.Store, Base.CustomerGroup, Base.Spu, Base.Supplier, Base.Warehouse {
    productType?: string | null;
    stockActionOrderType?: string | null;
    stockActionOrderId?: number | null;
    stockActionOrderNumber?: string | null;
    relationType?: string | null;
    businessType?: string | null;
    qty?: number | null;
    remark?: string | null;
    finisherId?: number | null;
    finisher?: string | null;
    finishedTime?: Date | null;
    spuAttributes?: Record<string, any>;
  }
  interface StockActionLogRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    stockActionOrderType: string | null;
    stockActionOrderNumber: string | null;
    relationType: string | null;
    businessType: string | null;
    storeId: number | null;
    customerGroupId: number | null;
    spuId: number | null;
    supplierId: number | null;
    warehouseId: string | null;
    specAttributes: BasicData.SpecAttributesDto | null;
    creator: string | null;
    finishedTimeStart: Date | null;
    finishedTimeEnd: Date | null;
  }
  interface StockActionLogDto extends Base.AuditedEntityDto, Base.Store, Base.CustomerGroup, Base.Spu, Base.Supplier, Base.Warehouse {
    productType?: string | null;
    stockActionOrderType?: string | null;
    stockActionOrderId?: number | null;
    stockActionOrderNumber?: string | null;
    relationType?: string | null;
    businessType?: string | null;
    skuId?: number | null;
    qty?: number | null;
    remark?: string | null;
    finisherId?: number | null;
    finisher?: string | null;
    finishedTime?: Date | null;
    spuAttributes?: Record<string, any>;
    specAttributes?: BasicData.SpecAttributesDto | null;
  }
  interface ExpressOrderRequest extends Base.PagedResultRequestDto {
    number: string | null;
    customerCode: string | null;
  }
  interface ExpressOrderDto extends Base.AuditedEntityDto {
    number?: string | null;
    customerCode?: string | null;
    expressOrderItems?: Array<ExpressOrderItemDto>;
  }
  interface ExpressOrderItemDto extends ExpressOrderDto {
    expressOrderId?: number | null;
    grid?: string | null;
    orderNumber?: string | null;
    customerPONumber?: string | null;
    lensName?: string | null;
    qty?: number | null;
  }
  interface ExpressOrderItemRequest extends Base.PagedResultRequestDto {
    number: string | null;
    customerCode: string | null;
    grid: string | null;
    orderNumber: string | null;
    customerPONumber: string | null;
    lensName: string | null;
  }
  interface LeaveStockBatchRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    number: string | null;
    purchaseBatchNumber: string | null;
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
    customerSpuCode: string | null;
    customerSpuBagNumber: string | null;
    spuId: number | null;
    supplierId: string | null;
    warehouseId: number | null;
    noInputWorkStepId: number | null;
    inputWorkStepId: number | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    finishedOnStart: Date | null;
    finishedOnEnd: Date | null;
    isPrinted: boolean | null;
    status: string;
  }
  interface LeaveStockBatchDto extends Base.AuditedEntityDto, Base.Relation, Base.Store, Base.CustomerGroup, Base.Company, Base.SalesSpu, Base.CustomerSpu {
    productType?: string | null;
    leaveStockPlanId?: number | null;
    number?: string | null;
    purchaseBatchId?: number | null;
    purchaseBatchNumber?: string | null;
    departmentId?: number | null;
    departmentCode?: string | null;
    departmentName?: string | null;
    skuItems?: string | null;
    spuCode?: string | null;
    warehouseCode?: string | null;
    qty?: number | null;
    leaveStockQty?: number | null;
    isPrinted?: boolean;
    status?: string;
    finishedTime?: Date | null;
    remark?: string | null;
    skuInfos: Array<LeaveStockBatchItemDto>;
    leaveStockBatchWorkSteps?: Array<LeaveStockBatchWorkStepDto>;
    workStepIds?: Array<number> | null;
    leaveStockBatchTrackings?: Array<LeaveStockBatchTrackingDto>;
    currentLeaveStockBatchTracking?: LeaveStockBatchTrackingDto;
    auditLogs?: Array<LogCenter.AuditLogDto>;
  }
  interface LeaveStockBatchItemDto extends Base.SalesSpu, Base.CustomerSpu, Base.Brand, Base.SkuInfoDto {
    leaveStockBatchId?: number | null;
    relationItemId?: number | null;
  }
  interface LeaveStockBatchItemQueryRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    number: string | null;
    purchaseBatchNumber: string | null;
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
    isPrinted: boolean | null;
    status: string;
  }
  interface LeaveStockBatchItemExpandedDto extends Base.AuditedEntityDto {
    uniqueKey?: string | null;
    leaveStockBatchId?: number | null;
    productType?: string | null;
    number?: string | null;
    leaveStockPlanId?: number | null;
    purchaseBatchId?: number | null;
    purchaseBatchNumber?: string | null;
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
    isPrinted?: boolean;
    printerId?: number | null;
    printer?: string | null;
    printedTime?: Date | null;
    finisherId?: number | null;
    finisher?: string | null;
    finishedTime?: Date | null;
    cancelerId?: number | null;
    canceler?: string | null;
    canceledTime?: Date | null;
    remark?: string | null;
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
    leaveStockQty?: number | null;
    billingQty?: number | null;
  }
  interface LeaveStockBatchWorkStepDto {
    id?: number | null;
    salesSpuId?: number | null;
    workStepId?: number | null;
    sequence?: number | null;
    workStepCode?: string | null;
    workStepName?: string | null;
  }
  interface LeaveStockBatchTrackingDto extends Base.AuditedEntityDto {
    leaveStockBatchId?: number | null;
    outDepartmentId?: number | null;
    outDepartmentName?: string | null;
    inDepartmentId?: number | null;
    inDepartmentName?: string | null;
    workStepId?: number | null;
    workStepName?: string | null;
    reason?: string | null;
    employeeId?: number | null;
    employeeName?: string | null;
  }
  interface LeaveStockBatchBillRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    number: string | null;
    relationType: string | null;
    relationId: number | null;
    relationNumber: string | null;
    relationCustomerOrderNumber: string | null;
    relationCustomerPONumber: string | null;
    storeId: number | null;
    customerGroupId: number | null;
    salesSpuCode: string | null;
    customerSpuCode: string | null;
    spuId: number | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    finishedOnStart: Date | null;
    finishedOnEnd: Date | null;
    notInKeys: Array<string>;
  }
  interface LeaveStockBatchBillDto extends Base.AuditedEntityDto, Base.Relation, Base.Store, Base.CustomerGroup, Base.Company, Base.SalesSpu, Base.CustomerSpu, Base.Spu {
    key?: string | null;
    productType?: string | null;
    number?: string | null;
    departmentId?: number | null;
    departmentCode?: string | null;
    departmentName?: string | null;
    qty?: number | null;
  }
  interface AddLeaveStockBatchTrackingRequest {
    leaveStockBatchNumber?: string | null;
    workStepId?: number | null;
    employeeId?: number | null;
    reason?: string | null;
  }
  interface SyncLeaveStockBatchWorkStepsRequest {
    id?: number | null;
    workStepIds?: Array<number> | null;
  }
  interface LeaveStockPlanDto extends Base.AuditedEntityDto, Base.Relation, Base.Store, Base.CustomerGroup, Base.Company, Base.SalesSpu {
    productType?: string | null;
    departmentId?: number | null;
    departmentCode?: string | null;
    departmentName?: string | null;
    qty?: number | null;
    status?: string;
    remark?: string | null;
    skuInfos: Array<LeaveStockPlanItemDto>;
  }
  interface LeaveStockPlanItemDto extends Base.SalesSpu, Base.CustomerSpu, Base.Brand, Base.SkuInfoDto {
    id?: number | null;
    leaveStockPlanId?: number | null;
  }
}
