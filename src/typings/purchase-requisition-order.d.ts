declare namespace PurchaseRequisition {
  interface PurchaseRequisitionOrderRequest extends Base.PageRequest {
    number: string | null;
    serialNumber: string | null;
    departmentId: number | null;
    companyId: number | null;
    spuId: number | null;
    createdByName: string | null;
    createdOnStart: Date | null;
    createdOnEnd: Date | null;
    status: string;
  }
  interface PurchaseRequisitionOrderResponse extends Base.Response {
    isAssign?: boolean;
    number?: string | null;
    serialNumber?: string | null;
    companyId?: number | null;
    companyCode?: string | null;
    companyName?: string | null;
    departmentId?: number | null;
    departmentCode?: string | null;
    departmentNumberCode?: string | null;
    departmentName?: string | null;
    qty?: number | null;
    deductQty?: number | null;
    customizedQty?: number | null;
    leaveStockQty?: number | null;
    oweQty?: number | null;
    pendingLeaveStockQty?: number | null;
    status?: string;
    remark?: string | null;
    purchaseRequisitionOrderItems: Array<PurchaseRequisitionOrderItemResponse>;
    auditLogs?: Array<LogCenter.AuditLogResponse>;
    work?: Work.WorkResponse;
  }
  interface PurchaseRequisitionOrderItemResponse extends Base.SkuInfoResponse {
    id?: number | null;
    purchaseRequisitionOrderId?: number | null;
    pendingPurchaseQty?: number | null;
    isFirst?: boolean;
    weeklyUsage?: number | null;
    currentQty?: number | null;
    purpose?: string | null;
    mustDeliveryOn?: Date | null;
    deliveryAddress?: string | null;
    deliveryOn?: Date | null;
    remark?: string | null;
  }
  interface GenerateBatch {
    purchaseRequisitionOrderId?: number | null;
    skuInfos: Array<Base.SkuInfoResponse>;
  }
  interface AssignPurchaseRequisitionOrder {
    purchaseRequisitionOrderId?: number | null;
    leaveStockPlanSkuInfos: Array<Base.SkuInfoResponse>;
    purchasePlanSkuInfos: Array<Base.SkuInfoResponse>;
  }
}
