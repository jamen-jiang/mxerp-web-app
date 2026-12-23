declare namespace PMC {
  interface ExternalLeaveStockOrderRequest extends Base.PagedResultRequestDto {
    productType: string | null;
    number: string | null;
    customerOrderNumber: string | null;
    customerPONumber: string | null;
    storeId: number | null;
    customerGroupId: number | null;
    salesSpuCode: string | null;
    spuId: string | null;
    orderOnStart: Date | null;
    orderOnEnd: Date | null;
    deliveryOnStart: Date | null;
    deliveryOnEnd: Date | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
    finishedTimeStart: Date | null;
    finishedTimeEnd: Date | null;
    status: string;
    noInputWorkStepId: number | null;
    inputWorkStepId: number | null;
    creator: string | null;
  }
  interface ExternalLeaveStockOrderDto extends Base.AuditedEntityDto, Base.Store, Base.CustomerGroup, Base.SalesSpu, Base.Spu, Base.Supplier {
    productType?: string | null;
    number?: string | null;
    customerOrderNumber?: string | null;
    customerPONumber?: string | null;
    orderOn?: Date | null;
    deliveryOn?: Date | null;
    orderQty?: number | null;
    qty?: number | null;
    status?: string;
    songCangKu?: boolean;
    faLiao?: boolean;
    kouZhang?: boolean;
    songBaoZhuang?: boolean;
    etc?: boolean;
    daMai?: boolean;
    huangYou?: boolean;
    daYinTiaoMa?: boolean;
    tieBeiTie?: boolean;
    huanJingDai?: boolean;
    daBao?: boolean;
    zhuangXiangMingXi?: boolean;
    chuHuoJianCha?: boolean;
    fengXiang?: boolean;
    remark?: string | null;
    isPrinted?: boolean;
    finishedTime?: Date | null;
    externalLeaveStockOrderTrackings?: Array<ExternalLeaveStockOrderTrackingDto> | null;
    currentExternalLeaveStockOrderTracking?: ExternalLeaveStockOrderTrackingDto | null;
    auditLogs?: Array<LogCenter.AuditLogDto>;
  }
  interface ExternalLeaveStockOrderTrackingDto extends Base.CreationAuditedEntityDto {
    externalLeaveStockOrderId?: number | null;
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
  interface AddExternalLeaveStockOrderTrackingRequest {
    externalLeaveStockOrderNumber?: string;
    workStepId?: number;
    employeeId?: number;
    reason?: string | null;
  }
  interface ExternalRetailOrderTrackingRequest extends Base.PagedResultRequestDto {
    externalRetailOrderNumber: string | null;
    employeeId: number | null;
    outDepartmentId: number | null;
    inDepartmentId: number | null;
    workStepId: number | null;
    reason: string | null;
    creationTimeStart: Date | null;
    creationTimeEnd: Date | null;
  }
  interface ExternalRetailOrderTrackingDto extends Base.CreationAuditedEntityDto {
    outDepartmentCode?: string | null;
    outDepartmentName?: string | null;
    inDepartmentCode?: string | null;
    inDepartmentName?: string | null;
    workStepId?: number | null;
    workStepName?: string | null;
    reason?: string | null;
    externalRetailOrderNumber?: string | null;
    employeeId?: number | null;
    employeeName?: string | null;
  }
  interface AddExternalRetailOrderTrackingRequest {
    externalRetailOrderNumber?: string | null;
    externalRetailOrderWorkStepId?: number | null;
    reason?: string | null;
    employeeId?: number | null;
  }
}
