declare namespace PurchaseRequisition {
  interface PurchaseRequisitionOrderRequest extends Base.PagedResultRequestDto {
    number: string | null;
    serialNumber: string | null;
    departmentId: number | null;
    companyId: number | null;
    spuId: number | null;
    creator: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    status: string;
  }
  interface PurchaseRequisitionOrderDto extends Base.AuditedEntityDto {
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
    purchaseRequisitionOrderItems: Array<PurchaseRequisitionOrderItemDto>;
    auditLogs?: Array<LogCenter.AuditLogDto>;
    work?: Work.WorkDto;
  }
  interface PurchaseRequisitionOrderItemDto extends Base.SkuInfoDto {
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
    skuInfos: Array<Base.SkuInfoDto>;
  }
  interface AssignPurchaseRequisitionOrder {
    purchaseRequisitionOrderId?: number | null;
    leaveStockPlanSkuInfos: Array<Base.SkuInfoDto>;
    purchasePlanSkuInfos: Array<Base.SkuInfoDto>;
  }
}
