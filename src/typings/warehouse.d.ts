declare namespace Warehouse {
  interface InventoryOrderRequest extends Base.PageRequest {
    productType: string | null;
    number: string | null;
    createdByName: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
    status: string;
    spuId: number | null;
    supplierId: string | null;
    warehouseId: number | null;
  }
  interface InventoryOrderResponse extends Base.Response {
    productType?: string | null;
    number?: string | null;
    skuItems?: string | null;
    qty?: number | null;
    profitQty?: number | null;
    lossQty?: number | null;
    status?: string;
    finishedOn?: Date | null;
    remark?: string | null;
    skuInfos: Array<InventoryOrderItemResponse>;
    auditLogs?: Array<LogCenter.AuditLogResponse>;
  }
  interface InventoryOrderItemResponse extends Base.SkuInfoResponse {
    id?: number | null;
    inventoryOrderId?: number | null;
  }
  interface SpuStockRequest extends Base.PageRequest {
    productType: string | null;
    group: string | null;
    spuId: number | null;
    supplierId: number | null;
    warehouseId: number | null;
    isGreaterThanZero: boolean | null;
    isFreezeQtyGreaterThanZero: boolean | null;
    qtyType?: string | null;
  }
  interface SpuStockResponse extends Base.Spu, Base.Supplier, Base.Warehouse {
    productType?: string | null;
    qty?: number | null;
    freezeQty?: number | null;
    actualQty?: number | null;
    upperLimitQty?: number | null;
    lowerLimitQty?: number | null;
    unitCode?: string | null;
  }
  interface StockRequest extends Base.PageRequest {
    productType: string | null;
    spuId: number | null;
    supplierId: number | null;
    warehouseId: number | null;
    skuAttributes: Record<string, any> | null;
    isGreaterThanZero: boolean | null;
    isFreezeQtyGreaterThanZero: boolean | null;
  }
  interface StockResponse extends Base.Response, Base.Spu, Base.Supplier, Base.Warehouse {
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
    skuAttributes?: Record<string, any>;
  }
  interface EnterStockOrderRequest extends Base.PageRequest {
    productType: string | null;
    number: string | null;
    relationType: string | null;
    relationNumber: string | null;
    businessType: string | null;
    spuId: number | null;
    supplierId: string | null;
    warehouseId: number | null;
    createdByName: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
    status: string;
  }
  interface EnterStockOrderResponse extends Base.Response {
    productType?: string | null;
    number?: string | null;
    relationType?: string | null;
    relationNumber?: string | null;
    businessType?: string | null;
    skuItems?: string | null;
    qty?: number | null;
    reversalQty?: number | null;
    //originalQty?: number | null;
    status?: string;
    //finishedOn?: Date | null;
    remark?: string | null;
    skuInfos: Array<EnterStockOrderItemResponse>;
    auditLogs?: Array<LogCenter.AuditLogResponse>;
  }
  interface EnterStockOrderItemResponse extends Base.SkuInfoResponse {
    id?: number | null;
    enterStockOrderId?: number | null;
  }
  interface GenerateEnterStockOrderFromPurchaseOrder {
    purchaseOrderId?: number | null;
    skuInfos?: Array<Base.SkuInfoResponse>;
  }
  interface GenerateRedEnterStockOrder {
    enterStockOrderId?: number | null;
    remark?: string | null;
    skuInfos?: Array<Base.SkuInfoResponse>;
  }
  interface LeaveStockOrderRequest extends Base.PageRequest {
    productType: string | null;
    number: string | null;
    relationType: string | null;
    relationNumber: string | null;
    businessType: string | null;
    spuId: number | null;
    supplierId: number | null;
    warehouseId: number | null;
    createdByName: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
    finishedOnStart: Date | null;
    finishedOnEnd: Date | null;
    status: string;
  }
  interface LeaveStockOrderResponse extends Base.Response {
    productType?: string | null;
    number?: string | null;
    relationType?: string | null;
    relationNumber?: string | null;
    businessType?: string | null;
    skuItems?: string | null;
    qty?: number | null;
    reversalQty?: number | null;
    status?: string;
    //finishedOn?: Date | null;
    remark?: string | null;
    skuInfos: Array<LeaveStockOrderItemResponse>;
    auditLogs?: Array<LogCenter.AuditLogResponse>;
  }
  interface LeaveStockOrderItemResponse extends Base.SkuInfoResponse {
    id?: number | null;
    leaveStockOrderId?: number | null;
  }
  interface GenerateLeaveStockOrderFromBatch {
    leaveStockBatchId?: number | null;
    skuInfos?: Array<Base.SkuInfoResponse>;
  }
  interface GenerateEnterStockOrderFromBatch {
    leaveStockBatchId?: number | null;
    businessType?: string | null;
    remark?: string | null;
    skuInfos?: Array<Base.SkuInfoResponse>;
  }
  interface GenerateRedLeaveStockOrder {
    leaveStockOrderId?: number | null;
    remark?: string | null;
    skuInfos?: Array<Base.SkuInfoResponse>;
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
  interface SpuStockActionLogRequest extends Base.PageRequest {
    productType: string | null;
    stockActionOrderType: string | null;
    stockActionOrderNumber: string | null;
    relationType: string | null;
    businessType: string | null;
    storeId: number | null;
    companyId: number | null;
    spuId: number | null;
    supplierId: number | null;
    warehouseId: string | null;
    createdByName: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
  }
  interface SpuStockActionLogResponse extends Base.Response, Base.Store, Base.Company, Base.Spu, Base.Supplier, Base.Warehouse {
    productType?: string | null;
    stockActionOrderType?: string | null;
    stockActionOrderId?: number | null;
    stockActionOrderNumber?: string | null;
    relationType?: string | null;
    businessType?: string | null;
    qty?: number | null;
    remark?: string | null;
    finishedBy?: number | null;
    finishedByName?: string | null;
    finishedOn?: Date | null;
    spuAttributes?: Record<string, any>;
  }
  interface StockActionLogRequest extends Base.PageRequest {
    productType: string | null;
    stockActionOrderType: string | null;
    stockActionOrderNumber: string | null;
    relationType: string | null;
    businessType: string | null;
    storeId: number | null;
    companyId: number | null;
    spuId: number | null;
    supplierId: number | null;
    warehouseId: string | null;
    skuAttributes: Record<string, any> | null;
    createdByName: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
  }
  interface StockActionLogResponse extends Base.Response, Base.Store, Base.Company, Base.Spu, Base.Supplier, Base.Warehouse {
    productType?: string | null;
    stockActionOrderType?: string | null;
    stockActionOrderId?: number | null;
    stockActionOrderNumber?: string | null;
    relationType?: string | null;
    businessType?: string | null;
    skuId?: number | null;
    qty?: number | null;
    remark?: string | null;
    finishedBy?: number | null;
    finishedByName?: string | null;
    finishedOn?: Date | null;
    spuAttributes?: Record<string, any>;
    skuAttributes?: Record<string, any>;
  }
  interface ExpressOrderRequest extends Base.PageRequest {
    number: string | null;
    customerCode: string | null;
  }
  interface ExpressOrderResponse extends Base.Response {
    number?: string | null;
    customerCode?: string | null;
    expressOrderItems?: Array<ExpressOrderItemResponse>;
  }
  interface ExpressOrderItemResponse extends ExpressOrderResponse {
    expressOrderId?: number | null;
    grid?: string | null;
    orderNumber?: string | null;
    customerPONumber?: string | null;
    lensName?: string | null;
    qty?: number | null;
  }
  interface ExpressOrderItemRequest extends Base.PageRequest {
    number: string | null;
    customerCode: string | null;
    grid: string | null;
    orderNumber: string | null;
    customerPONumber: string | null;
    lensName: string | null;
  }
  interface LeaveStockBatchRequest extends Base.PageRequest {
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
    companyId: number | null;
    salesSpuCode: string | null;
    customerSpuCode: string | null;
    customerSpuBagNumber: string | null;
    spuId: number | null;
    supplierId: string | null;
    warehouseId: number | null;
    noInputWorkStepId: number | null;
    inputWorkStepId: number | null;
    createdByName: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
    finishedOnStart: Date | null;
    finishedOnEnd: Date | null;
    isPrinted: boolean | null;
    status: string;
  }
  interface LeaveStockBatchResponse extends Base.Response, Base.Relation, Base.Store, Base.Company, Base.SalesSpu, Base.CustomerSpu {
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
    remark?: string | null;
    skuInfos: Array<LeaveStockBatchItemResponse>;
    leaveStockBatchWorkSteps?: Array<LeaveStockBatchWorkStepResponse>;
    workStepIds?: Array<number> | null;
    leaveStockBatchTrackings?: Array<LeaveStockBatchTrackingResponse>;
    currentLeaveStockBatchTracking?: LeaveStockBatchTrackingResponse;
    auditLogs?: Array<LogCenter.AuditLogResponse>;
  }
  interface LeaveStockBatchItemResponse extends Base.SalesSpu, Base.CustomerSpu, Base.Brand, Base.SkuInfoResponse {
    leaveStockBatchId?: number | null;
    relationItemId?: number | null;
  }
  interface LeaveStockBatchWorkStepResponse {
    id?: number | null;
    salesSpuId?: number | null;
    workStepId?: number | null;
    sequence?: number | null;
    workStepCode?: string | null;
    workStepName?: string | null;
  }
  interface LeaveStockBatchTrackingResponse extends Base.Response {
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
  interface LeaveStockBatchBillRequest extends Base.PageRequest {
    productType: string | null;
    number: string | null;
    relationType: string | null;
    relationId: number | null;
    relationNumber: string | null;
    relationCustomerOrderNumber: string | null;
    relationCustomerPONumber: string | null;
    storeId: number | null;
    companyId: number | null;
    salesSpuCode: string | null;
    customerSpuCode: string | null;
    spuId: number | null;
    createdByName: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
    finishedOnStart: Date | null;
    finishedOnEnd: Date | null;
    notInKeys: Array<string>;
  }
  interface LeaveStockBatchBillResponse extends Base.Response, Base.Relation, Base.Store, Base.Company, Base.SalesSpu, Base.CustomerSpu, Base.Spu {
    key?: string | null;
    productType?: string | null;
    number?: string | null;
    companyId?: number | null;
    companyCode?: string | null;
    companyName?: string | null;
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
  interface LeaveStockPlanResponse extends Base.Response, Base.Relation, Base.Store, Base.Company, Base.SalesSpu {
    productType?: string | null;
    departmentId?: number | null;
    departmentCode?: string | null;
    departmentName?: string | null;
    skuItems?: string | null;
    qty?: number | null;
    status?: string;
    remark?: string | null;
    skuInfos: Array<LeaveStockPlanItemResponse>;
  }
  interface LeaveStockPlanItemResponse extends Base.SalesSpu, Base.CustomerSpu, Base.Brand, Base.SkuInfoResponse {
    id?: number | null;
    leaveStockPlanId?: number | null;
  }
}
